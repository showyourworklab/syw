import type { Settings } from '@contentauth/c2pa-web'
import type { Manifest as C2paManifest, ManifestStore, StatusCodes, ValidationStatus } from '@contentauth/c2pa-types'
import { DETAIL_TRUST_KEYS, DETAIL_TRUST_ORDER, FALLBACK_TRUST_KEYS, INTEGRITY_KEYS, TRUST_KEYS } from '#constants/data'
import { TRUST_LIST_FETCH_TIMEOUT, TRUST_LIST_SCOPES, TRUST_LIST_REQUESTS_KEY, TRUST_LIST_SOURCES, TRUST_LIST_TYPES, EXPIRED_CODES, TIMESTAMP_CODES, TRUSTED_CODES, UNTRUSTED_CODES } from '#constants/trust'
import type { FallbackStatusCodes, ManifestValidation, TrustListScope, TrustListSettings, TrustListSource, TrustListType } from '#types/trust'
import type { DetailTrust, DetailTrustKey, FallbackTrustKey } from '#types/data'

/**
 * Gets the page-wide map of trust list requests
 * @function
 * @return Map of trust list URL to pending or settled request
 */
const getTrustListRequests = (): Map<string, Promise<string>> => {
	const scope = globalThis as typeof globalThis & { [TRUST_LIST_REQUESTS_KEY]?: Map<string, Promise<string>> }
	return scope[TRUST_LIST_REQUESTS_KEY] ??= new Map()
}

/**
 * Fetches a remote trust list as it is published
 * @async
 * @param url - Trust list URL
 * @return Raw trust list contents
 * @throws If the request fails or times out
 */
export const fetchRawTrustList = async (url: string): Promise<string> => {
	const response = await fetch(url, { signal: AbortSignal.timeout(TRUST_LIST_FETCH_TIMEOUT) })
	if(!response.ok) throw new Error(`${response.status} ${url}`)
	return response.text()
}

/**
 * Fetches a remote trust list
 * @async
 * @param url - Trust list URL
 * @param type - Trust list type
 * @return Cleaned trust list contents, empty if the list has no certificates or OIDs
 * @throws If the request fails or times out
 */
export const fetchTrustListContents = async (url: string, type: TrustListType): Promise<string> => {
	return cleanTrustList(await fetchRawTrustList(url), type)
}

/**
 * Imports a trust list's bundled copy
 * @async
 * @param fallback - Import of the bundled copy
 * @return Bundled trust list contents, empty if it has none or it fails to load
 */
export const importTrustList = (fallback: TrustListSource['fallback']): Promise<string> => {
	return fallback ? fallback().then(({ default: list }) => list).catch(() => '') : Promise.resolve('')
}

/**
 * Fetches a remote trust list once per page, falling back to the bundled copy
 * @async
 * @param url - Trust list URL
 * @param type - Trust list type
 * @param fallback - Import of the bundled copy
 * @return Trust list contents
 */
export const fetchTrustList = (url: string, type: TrustListType, fallback: TrustListSource['fallback']): Promise<string> => {
	const requests = getTrustListRequests()
	let request = requests.get(url)
	if(!request) {
		request = fetchTrustListContents(url, type)
			.catch(() => '')
			.then(contents => contents || importTrustList(fallback))
		requests.set(url, request)
	}
	return request
}

/**
 * Gets a trust list from its remote source, or its bundled copy if it has none
 * @async
 * @param source - Trust list source
 * @return Trust list contents
 */
export const getTrustList = (source: TrustListSource): Promise<string> => {
	return source.url ? fetchTrustList(source.url, source.type, source.fallback) : importTrustList(source.fallback)
}

/**
 * Gets the joined contents of every trust list of a scope and type
 * @async
 * @param scope - Trust list scope
 * @param type - Trust list type
 * @param level - Fallback trust level of the lists, or none for the official lists
 * @return Joined trust list contents
 */
export const getTrustListsByType = async (scope: TrustListScope, type: TrustListType, level?: FallbackTrustKey): Promise<string> => {
	const sources = (Object.values(TRUST_LIST_SOURCES) as TrustListSource[])
		.filter(source => source.scopes.includes(scope) && source.type === type && source.level === level)
	const lists = await Promise.all(sources.map(getTrustList))
	return joinTrustLists(lists, type)
}

/**
 * Gets trust settings of a scope, only fetching lists that are not overridden
 * @async
 * @param scope - Trust list scope
 * @param overrides - Custom trust anchors, user anchors, allowed list and trust config (EKUs)
 * @return Trust anchors, user anchors, allowed list and trust config, omitting any that are empty
 */
export const getTrustListSettings = async (scope: TrustListScope, overrides: TrustListSettings = {}): Promise<TrustListSettings> => {
	const entries = await Promise.all(Object.values(TRUST_LIST_TYPES).map(async type =>
		[type, overrides[type] || await getTrustListsByType(scope, type)] as const
	))
	return Object.fromEntries(entries.filter(([, value]) => value.length > 0))
}

/**
 * Gets settings that add the trust lists of a fallback trust level, to be merged over the C2PA instance's settings
 * @async
 * @param level - Fallback trust level
 * @return Settings for a fallback trust read, empty when the level has no lists
 */
export const getFallbackTrustSettings = async (level: FallbackTrustKey): Promise<Settings> => {
	const entries = await Promise.all(Object.values(TRUST_LIST_SCOPES).map(async scope => {
		const lists = await Promise.all(Object.values(TRUST_LIST_TYPES).map(async type =>
			[type, await getTrustListsByType(scope, type, level)] as const
		))
		return [scope, Object.fromEntries(lists.filter(([, value]) => value.length > 0))] as const
	}))
	// Leave out scopes without lists of the level, like CAWG, so they keep the C2PA instance's settings
	return Object.fromEntries(entries.filter(([, value]) => Object.keys(value).length > 0))
}

/**
 * Gets a manifest's validation from its status codes
 * @function
 * @param statusCodes - Status codes of the manifest
 * @param fallbackStatusCodes - Status codes of the manifest with the trust lists of each fallback trust level
 * @return Manifest validation
 */
export const getManifestValidation = (
	statusCodes: Pick<StatusCodes, 'success' | 'failure'> | null,
	fallbackStatusCodes: FallbackStatusCodes<Pick<StatusCodes, 'success'>> = {}
): ManifestValidation => {
	if(!statusCodes) return { integrity: INTEGRITY_KEYS.UNAVAILABLE, signer: null }
	// An untrusted signer doesn't change whether the details match what was signed
	const isInvalid = statusCodes.failure.some(({ code }) => !UNTRUSTED_CODES.includes(code))
	// Nothing about an invalid manifest is shown, including who signed it
	if(isInvalid) return { integrity: INTEGRITY_KEYS.INVALID, signer: null }
	return {
		integrity: INTEGRITY_KEYS.VALID,
		// An expired certificate can't be trusted, even if it's on a trust list
		signer: statusCodes.failure.some(({ code }) => code === EXPIRED_CODES.CLAIM)
			? TRUST_KEYS.UNTRUSTED_EXPIRED
			: getTrust(TRUSTED_CODES.CLAIM, statusCodes, fallbackStatusCodes),
	}
}

/**
 * Gets how far a certificate is trusted from its trusted status code
 * Fallback reads have more trust lists, so the earliest one that trusts it decides anything the first read didn't trust
 * @function
 * @param code - Status code of the trusted certificate (i.e. signingCredential.trusted)
 * @param statusCodes - Status codes of the manifest
 * @param fallbackStatusCodes - Status codes of the manifest with the trust lists of each fallback trust level
 * @return Trust key
 */
export const getTrust = (
	code: string,
	statusCodes: Pick<StatusCodes, 'success'> | null,
	fallbackStatusCodes: FallbackStatusCodes<Pick<StatusCodes, 'success'>> = {}
): typeof TRUST_KEYS.TRUSTED | FallbackTrustKey | typeof TRUST_KEYS.UNTRUSTED => {
	const hasSuccess = (codes: Pick<StatusCodes, 'success'> | null | undefined) =>
		Boolean(codes?.success.some(status => status.code === code))
	if(hasSuccess(statusCodes)) return TRUST_KEYS.TRUSTED
	return FALLBACK_TRUST_KEYS.find(level => hasSuccess(fallbackStatusCodes[level])) ?? TRUST_KEYS.UNTRUSTED
}

/**
 * Checks if a manifest's details still match what was signed, which is the only case its details are shown
 * @function
 * @param validation - Manifest validation
 * @return True if valid
 */
export const isManifestValid = (validation: ManifestValidation | null | undefined): boolean =>
	validation?.integrity === INTEGRITY_KEYS.VALID

/**
 * Gets the source of a manifest's signing time from its time-stamp status codes
 * @function
 * @param statusCodes - Status codes of the manifest
 * @param fallbackStatusCodes - Status codes of the manifest with the trust lists of each fallback trust level
 * @return Trust key, or null when the signature has no time-stamp or it failed validation
 */
export const getSignedTimestampSource = (
	statusCodes: StatusCodes | null,
	fallbackStatusCodes: FallbackStatusCodes<StatusCodes> = {}
): DetailTrustKey | null => {
	const hasCode = (codes: StatusCodes | null | undefined, code: string) => Boolean(
		codes && [
			...codes.success,
			...codes.informational,
			...codes.failure
		].some(status =>
			status.code === code
		)
	)
	const isInvalid = statusCodes?.failure.some(({ code }) =>
		TIMESTAMP_CODES.INVALID.includes(code)
	)
	const fallbackLevel = FALLBACK_TRUST_KEYS.find(level => hasCode(fallbackStatusCodes[level], TIMESTAMP_CODES.TRUSTED))
	if(!statusCodes || isInvalid) {
		return null
	} else if(hasCode(statusCodes, TIMESTAMP_CODES.TRUSTED)) {
		return DETAIL_TRUST_KEYS.TRUSTED
	} else if(fallbackLevel) {
		return fallbackLevel
	} else if(hasCode(statusCodes, TIMESTAMP_CODES.UNTRUSTED)) {
		return DETAIL_TRUST_KEYS.UNTRUSTED
	} else {
		return null
	}
}

/**
 * Gets the status codes of one assertion, keeping codes without a URL
 * @function
 * @param statusCodes - Status codes of the manifest
 * @param label - Assertion label (i.e. cawg.identity__1)
 * @return Status codes of the assertion
 */
export const getAssertionStatusCodes = (statusCodes: StatusCodes | null, label: string): StatusCodes | null => {
	if(!statusCodes) return null
	const isAssertion = ({ url }: ValidationStatus) => !url || url.endsWith(`c2pa.assertions/${label}`)
	return {
		success: statusCodes.success.filter(isAssertion),
		informational: statusCodes.informational.filter(isAssertion),
		failure: statusCodes.failure.filter(isAssertion),
	}
}

/**
 * Gets the least trusted of several detail trusts, for a detail combined from several assertions
 * @function
 * @param trusts - Detail trusts
 * @return Least trusted detail trust, or null when there are none
 */
export const getWeakestTrust = (trusts: DetailTrust[]): DetailTrust | null =>
	trusts.reduce<DetailTrust | null>((weakest, trust) =>
		!weakest || DETAIL_TRUST_ORDER.indexOf(trust.level) > DETAIL_TRUST_ORDER.indexOf(weakest.level)
			? trust
			: weakest
	, null)

/**
 * Gets a manifest's status codes from a manifest store
 *
 * An ingredient's results are those recorded when it was added, plus what this validation found differently, as described in https://spec.c2pa.org/specifications/specifications/2.4/specs/C2PA_Specification.html#_performing_recursive_validation
 * @function
 * @param manifest - C2paManifest entry
 * @param manifestStore - C2PA manifest store
 * @return Status codes
 */
export const getManifestStatusCodes = (manifest: C2paManifest, manifestStore: ManifestStore | null | undefined): StatusCodes | null => {
	const { validation_results, active_manifest, manifests } = manifestStore ?? {}
	if(!manifest.label) return null
	if(manifest.label === active_manifest) return validation_results?.activeManifest ?? null
	for(const [parentLabel, parent] of Object.entries(manifests ?? {})) {
		const ingredient = parent.ingredients?.find(({ active_manifest }) => active_manifest === manifest.label)
		if(!ingredient) continue
		const recorded = ingredient.validation_results?.activeManifest ?? null
		const deltas = validation_results?.ingredientDeltas?.find(({ ingredientAssertionURI }) =>
			ingredientAssertionURI.endsWith(`${parentLabel}/c2pa.assertions/${ingredient.label}`)
		)?.validationDeltas ?? null
		return recorded && deltas ? mergeStatusCodes(recorded, deltas) : recorded ?? deltas
	}
	return null
}

/**
 * Merges recorded status codes with deltas, where a delta replaces recorded codes of the same check and URL
 * @function
 * @param recorded - Status codes recorded when the ingredient was added
 * @param deltas - Status codes this validation found differently
 * @return Merged status codes
 */
const mergeStatusCodes = (recorded: StatusCodes, deltas: StatusCodes): StatusCodes => {
	// e.g. `signingCredential.trusted` and `signingCredential.untrusted` are the same check
	const getCheck = ({ code, url }: ValidationStatus) => `${code.slice(0, code.lastIndexOf('.'))} ${url ?? ''}`
	const checks = new Set([...deltas.success, ...deltas.informational, ...deltas.failure].map(getCheck))
	const keep = (statuses: ValidationStatus[]) => statuses.filter(status => !checks.has(getCheck(status)))
	return {
		success: [...deltas.success, ...keep(recorded.success)],
		informational: [...deltas.informational, ...keep(recorded.informational)],
		failure: [...deltas.failure, ...keep(recorded.failure)],
	}
}

/**
 * Checks if every signature in a manifest store is trusted, so fallback trust lists don't need checking
 * Ingredient results only list what changed since the ingredient was added, so an ingredient that isn't trusted has no trusted claim code rather than an untrusted one
 * @function
 * @param manifestStore - C2PA manifest store
 * @return Whether the manifest store is fully trusted
 */
export const isFullyTrusted = (manifestStore: ManifestStore): boolean => {
	if(manifestStore.validation_state !== 'Trusted') return false
	return Object.values(manifestStore.manifests ?? {}).every(manifest => {
		const statusCodes = getManifestStatusCodes(manifest, manifestStore)
		if(!statusCodes) return true
		const isClaimTrusted = statusCodes.success.some(({ code }) => code === TRUSTED_CODES.CLAIM)
		const hasUntrusted = statusCodes.failure.some(({ code }) => UNTRUSTED_CODES.includes(code))
		return isClaimTrusted && !hasUntrusted
	})
}

/**
 * Joins strings of PEM file contents
 * @function
 * @param pems - Array of raw string of PEM file contents
 * @returns Compined string of PEM file contents
 */
export const joinPem = (pems: string[]): string => {
	return pems.map(cleanPem).join("\n")
}

/**
 * Cleans string of PEM file contents
 * @function
 * @param pem - Raw string of PEM file contents
 * @returns Cleaned string of PEM file contents
 */
export const cleanPem = (pem: string): string => {
	const certs = pem.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g);
	return certs ? certs.join("\n") : "";
}

/**
 * Cleans string of trust config (.cfg) file contents
 * @function
 * @param cfg - Raw string of .cfg file contents, with one OID per line and optional // comments
 * @returns Trimmed lines of OIDs and comments, empty if there are no OIDs
 */
export const cleanTrustConfig = (cfg: string): string => {
	const lines = cfg.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
	return lines.some(line => /^\d+(\.\d+)+$/.test(line)) ? lines.join("\n") : "";
}

/**
 * Cleans trust list contents according to its type
 * @function
 * @param contents - Raw trust list contents
 * @param type - Trust list type
 * @returns Cleaned trust list contents
 */
export const cleanTrustList = (contents: string, type: TrustListType): string => {
	return type === TRUST_LIST_TYPES.TRUST_CONFIG ? cleanTrustConfig(contents) : cleanPem(contents)
}

/**
 * Joins trust lists of the same type
 * @function
 * @param lists - Raw trust list contents
 * @param type - Trust list type
 * @returns Joined trust list contents
 */
export const joinTrustLists = (lists: string[], type: TrustListType): string => {
	return lists.map(list => cleanTrustList(list, type)).filter(Boolean).join("\n")
}
