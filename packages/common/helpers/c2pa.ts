import { createC2pa } from '@contentauth/c2pa-web'
import type { Reader, C2pa, Config, Settings } from '@contentauth/c2pa-web'
import type { Manifest as C2paManifest, ManifestAssertion, ManifestStore, Action } from '@contentauth/c2pa-types'
import { C2PA_ACTIONS, C2PA_INGREDIENT_RELATIONSHIPS, C2PA_WEB_WASM_CDN_URL } from '#constants/c2pa'
import { getFallbackTrustSettings, getTrustListSettings, isFullyTrusted } from '#helpers/trust'
import { FALLBACK_TRUST_KEYS } from '#constants/data'
import { CAWG_IDENTITY_LABEL, CAWG_VERIFIED_IDENTITY_TYPES, TRUST_LIST_SCOPES } from '#constants/trust'
import { getIptcDigitalSourceTypeKey, isIptcDigitalSourceTypeAi, isIptcDigitalSourceTypeAiComposite, isIptcDigitalSourceTypeCamera } from '#helpers/iptc'
import type { C2paOptions } from '#types/c2pa'
import type { FallbackTrustKey, ManifestIdentityAccount, ManifestTypeIptc } from '#types/data'

/////////////// Initialize ///////////////

/**
 * Creates C2PA instance configuration
 * @async
 * @param c2paOptions - Optional overrides
 * @param c2paOptions.wasmSrc - Custom WASM source URL
 * @param c2paOptions.workerSrc - Custom worker script URL, for a CSP that blocks blob: workers
 * @param c2paOptions.settings.trust - Custom C2PA trust anchors, user anchors and allowed list
 * @param c2paOptions.settings.cawgTrust - Custom CAWG trust anchors, user anchors and allowed list
 * @return C2PA configuration object
 */
export const getC2paConfig = async (c2paOptions: C2paOptions = {}): Promise<Config> => ({
	wasmSrc: c2paOptions.wasmSrc || C2PA_WEB_WASM_CDN_URL,
	...(c2paOptions.workerSrc ? { workerSrc: c2paOptions.workerSrc } : {}),
	settings: {
		...(c2paOptions?.settings || {}),
		trust: {
			...(c2paOptions?.settings?.trust || {}),
			...(await getTrustListSettings(TRUST_LIST_SCOPES.C2PA, c2paOptions?.settings?.trust)),
		},
		cawgTrust: {
			...(c2paOptions?.settings?.cawgTrust || {}),
			...(await getTrustListSettings(TRUST_LIST_SCOPES.CAWG, c2paOptions?.settings?.cawgTrust)),
		}
	}
})

const sharedC2pa = new Map<string, Promise<C2pa>>()

/**
 * Gets the C2PA instance shared by everything on the page using the same options. Its worker and WASM stay loaded for the life of the page, a failed init is retried on the next call
 * @async
 * @function
 * @param c2paOptions - Optional overrides
 * @return C2PA instance
 */
export const getSharedC2pa = (c2paOptions: C2paOptions = {}): Promise<C2pa> => {
	const key = JSON.stringify(c2paOptions)
	let instance = sharedC2pa.get(key)
	if(!instance) {
		instance = getC2paConfig(c2paOptions).then(createC2pa)
		instance.catch(() => sharedC2pa.delete(key))
		sharedC2pa.set(key, instance)
	}
	return instance
}

/**
 * Fetches a media source
 * @async
 * @param src - Media URL
 * @return Blob and MIME type of the fetched file
 */
export const fetchMedia = async (src: string) => {
	const response = await fetch(src)
	const blob = await response.blob()
	const mimeType = blob.type || response.headers.get('content-type') || ''
	return { blob, mimeType }
}

/**
 * Reads C2PA data from a fetched media blob
 * @async
 * @param c2pa - C2PA instance
 * @param blob - Fetched media file
 * @param mimeType - MIME type of the fetched file
 * @param settings - Settings merged over the C2PA instance's settings for this read
 * @return Manifest store and reader
 */
export const readC2paFromBlob = async (c2pa: C2pa, blob: Blob, mimeType: string, settings?: Settings) => {
	const reader: Reader | null | undefined = await c2pa.reader.fromBlob(mimeType, blob, settings)
    const manifestStore = await reader?.manifestStore()
    return { manifestStore, reader }
}

/**
 * Reads C2PA data again with the trust lists of each fallback trust level in order, until a read is fully trusted
 * @async
 * @param c2pa - C2PA instance
 * @param blob - Fetched media file
 * @param mimeType - MIME type of the fetched file
 * @param manifestStore - Manifest store read with the official trust lists
 * @return Manifest stores read with the trust lists of each fallback trust level that was checked
 */
export const readFallbackManifestStores = async (c2pa: C2pa, blob: Blob, mimeType: string, manifestStore: ManifestStore | null | undefined) => {
	const manifestStores: Partial<Record<FallbackTrustKey, ManifestStore>> = {}
	let lastManifestStore = manifestStore
	for(const level of FALLBACK_TRUST_KEYS) {
		if(!lastManifestStore || isFullyTrusted(lastManifestStore)) break
		const settings = await getFallbackTrustSettings(level)
		if(!Object.keys(settings).length) continue
		const { manifestStore: fallbackManifestStore, reader } = await readC2paFromBlob(c2pa, blob, mimeType, settings)
		await reader?.free()
		if(!fallbackManifestStore) continue
		manifestStores[level] = fallbackManifestStore
		lastManifestStore = fallbackManifestStore
	}
	return manifestStores
}

/////////////// Actions ///////////////

/**
 * Gets a C2PA action value from manifest
 * @function
 * @param data - C2paManifest entry
 * @return C2PA actions
 */
export const getC2paActions = (data: C2paManifest | null | undefined): Action[] =>
	getAssertions(data, 'c2pa.actions', true).flatMap(a => (a.data as Record<string, any>)?.actions ?? [])

/**
 * Gets the first C2PA action of a name from manifest
 * @function
 * @param data - C2paManifest entry
 * @param action - C2PA action name
 * @return C2PA action
 */
export const getC2paAction = (data: C2paManifest | null | undefined, action: string): Action | undefined =>
	getC2paActions(data)?.find(a => a?.action === action)

/**
 * Checks if manifest contains a C2PA action
 * @function
 * @param data - C2paManifest entry
 * @param action - C2PA action name
 * @return Boolean
 */
export const hasC2paAction = (data: C2paManifest | null | undefined, action: string): boolean =>
	Boolean(getC2paAction(data, action))

/**
 * Gets the IPTC digital source type keys of all C2PA actions
 * @function
 * @param data - C2paManifest entry
 * @return IPTC digital source type keys
 */
export const getC2paActionsIptc = (data: C2paManifest | null | undefined): string[] =>
	(getC2paActions(data) ?? [])
		.map(a => getIptcDigitalSourceTypeKey(a?.digitalSourceType))
		.filter((key): key is string => Boolean(key))

/**
 * Gets the IPTC digital source type that best describes manifest
 * @function
 * @param data - C2paManifest entry
 * @return Camera or AI IPTC key if found, preferring the created action's, otherwise the created action's or first IPTC key
 */
export const getManifestIptc = (data: C2paManifest | null | undefined): ManifestTypeIptc => {
	const createdIptcKey = getIptcDigitalSourceTypeKey(getC2paAction(data, C2PA_ACTIONS.CREATED)?.digitalSourceType)
	const iptcKeys = getC2paActionsIptc(data)
	const iptcKey = [createdIptcKey, ...iptcKeys].find(key => isIptcDigitalSourceTypeCamera(key) || isIptcDigitalSourceTypeAi(key))
		?? createdIptcKey
		?? iptcKeys[0]
	return iptcKey as ManifestTypeIptc
}

/**
 * Checks if manifest was opened from a prior asset or has a parent ingredient
 * @function
 * @param data - C2paManifest entry
 * @return Boolean
 */
export const isEditedManifest = (data: C2paManifest | null | undefined): boolean =>
	hasC2paAction(data, C2PA_ACTIONS.OPENED)
	|| Boolean(data?.ingredients?.some(i => i?.relationship === C2PA_INGREDIENT_RELATIONSHIPS.PARENT_OF))

/**
 * Checks if an AI manifest edited existing media rather than generating new media
 * @function
 * @param data - C2paManifest entry
 * @param iptc - IPTC digital source type key of manifest
 * @return Boolean
 */
export const isAiEditedManifest = (data: C2paManifest | null | undefined, iptc: ManifestTypeIptc): boolean =>
	isEditedManifest(data) || Boolean(isIptcDigitalSourceTypeAiComposite(iptc))

/**
 * Gets the names of manifest's C2PA actions other than opened, which are the changes it made
 * @function
 * @param data - C2paManifest entry
 * @return C2PA action names
 */
export const getC2paChangeActions = (data: C2paManifest | null | undefined): string[] =>
	getC2paActions(data)
		.map(a => a?.action)
		.filter((action): action is string => Boolean(action) && action !== C2PA_ACTIONS.OPENED)

/////////////// Assertions ///////////////

/**
 * Gets all assertions of a label from manifest
 * @function
 * @param data - C2paManifest entry
 * @param label - Assertion label
 * @param fuzzyLabel - Match labels containing the label (i.e. c2pa.actions.v2, cawg.identity__1)
 * @return Assertions
 */
export const getAssertions = (data: C2paManifest | null | undefined, label: string, fuzzyLabel?: boolean): ManifestAssertion[] =>
	data?.assertions?.filter(a =>
		fuzzyLabel
			? a.label.includes(label)
			: a.label === label
	) ?? []

/**
 * Gets an assertion from manifest
 * @function
 * @param data - C2paManifest entry
 * @param label - Assertion label
 * @param fuzzyLabel - Match labels containing the label (i.e. c2pa.actions.v2, cawg.identity__1)
 * @return Assertion
 */
export const getAssertion = (data: C2paManifest | null | undefined, label: string, fuzzyLabel?: boolean): ManifestAssertion | undefined =>
	getAssertions(data, label, fuzzyLabel)[0]

/**
 * Gets an assertion's data from manifest
 * @function
 * @param data - C2paManifest entry
 * @param label - Assertion label
 * @param fuzzyLabel - Match labels containing the label (i.e. c2pa.actions.v2, cawg.identity__1)
 * @return Assertion data
 */
export const getAssertionData = (data: C2paManifest | null | undefined, label: string, fuzzyLabel?: boolean): Record<string, any> | undefined =>
	getAssertion(data, label, fuzzyLabel)?.data as Record<string, any> | undefined

/**
 * Checks if an assertion is attributed to the claim signer rather than gathered from elsewhere
 * @function
 * @param assertion - Assertion of the manifest
 * @return Boolean
 */
export const isAssertionAttributed = (assertion: ManifestAssertion | null | undefined): boolean =>
	assertion?.created === true

/**
 * Gets an EXIF value from manifest
 * @function
 * @param data - C2paManifest entry
 * @param key - EXIF value key
 * @return EXIF value
 */
export const getExifValue = (data: C2paManifest | null | undefined, key: string): unknown => {
	const exifData = getAssertionData(data, 'stds.exif')
	const exifValue = exifData?.[`exif:${key}`]
	return exifValue;
}

/**
 * Checks if an EXIF value exists in manifest
 * @function
 * @param data - C2paManifest entry
 * @return Boolean
 */
export const ifHasExif = (data: C2paManifest | null | undefined): boolean | undefined => {
	return data?.assertions?.some(a => a.label === 'stds.exif')
}

/**
 * Gets a schema.org value from manifest
 * @function
 * @param data - C2paManifest entry
 * @param key - Schema.org value key
 * @return Schema.org value
 */
export const getSchemaOrgValue = (data: C2paManifest | null | undefined, key: string): unknown => {
	const schemaData = getAssertionData(data, 'stds.schema-org', true)
	const schemaValue = schemaData?.[key]
	return schemaValue
}

/**
 * Gets the verified identities of a CAWG identity claims aggregation assertion
 * @function
 * @param assertion - CAWG identity assertion
 * @return Verified identities
 */
export const getCawgVerifiedIdentities = (assertion: ManifestAssertion): { type?: string, name?: string, username?: string, uri?: string, provider?: { name?: string } }[] => {
	const data = assertion.data as Record<string, any> | undefined
	// The credential may be flattened into the assertion or nested under named_actor
	return data?.verifiedIdentities ?? data?.named_actor?.verifiedIdentities ?? []
}

/**
 * Gets the name of manifest's CAWG identity and the assertion it came from
 * Prefers an X.509 certificate's organization or common name, then a verified document's name, then another verified identity's name, then a social media username
 * @function
 * @param data - C2paManifest entry
 * @return CAWG identity name and assertion, or null when manifest has none
 */
export const getCawgIdentityName = (data: C2paManifest | null | undefined): { name: string, assertion: ManifestAssertion } | null => {
	const assertions = getAssertions(data, CAWG_IDENTITY_LABEL, true)
	const getNames: ((assertion: ManifestAssertion) => string | undefined)[] = [
		// Despite its name, issuer is the organization of the certificate's subject
		a => (a.data as Record<string, any>)?.signature_info?.issuer ?? (a.data as Record<string, any>)?.signature_info?.common_name,
		a => getCawgVerifiedIdentities(a).find(i => i?.type === CAWG_VERIFIED_IDENTITY_TYPES.DOCUMENT_VERIFICATION && i.name)?.name,
		a => getCawgVerifiedIdentities(a).find(i => i?.type !== CAWG_VERIFIED_IDENTITY_TYPES.SOCIAL_MEDIA && i?.name)?.name,
		a => getCawgVerifiedIdentities(a).find(i => i?.type === CAWG_VERIFIED_IDENTITY_TYPES.SOCIAL_MEDIA && i.username)?.username,
	]
	for(const getName of getNames) {
		for(const assertion of assertions) {
			const name = getName(assertion)
			if(name) return { name, assertion }
		}
	}
	return null
}

/**
 * Gets the social media accounts of manifest's CAWG identity assertions
 * @function
 * @param data - C2paManifest entry
 * @return Social media accounts
 */
export const getCawgIdentityAccounts = (data: C2paManifest | null | undefined): ManifestIdentityAccount[] =>
	getAssertions(data, CAWG_IDENTITY_LABEL, true)
		.flatMap(getCawgVerifiedIdentities)
		.flatMap(i =>
			// Leaves out other schemes (i.e. javascript:) so the link is safe to open
			i?.type === CAWG_VERIFIED_IDENTITY_TYPES.SOCIAL_MEDIA && i.username && i.uri && /^https?:\/\//i.test(i.uri)
				? [{
					username: i.username,
					provider: i.provider?.name ?? null,
					uri: i.uri
				}]
				: []
		)

/**
 * Gets a CAWG metadata value from manifest
 * @function
 * @param data - C2paManifest entry
 * @param key - CAWG metadata value key
 * @return CAWG metadata value
 */
export const getCawgMetadataValue = (data: C2paManifest | null | undefined, key: string): unknown => {
	const cawgMetadataData = getAssertionData(data, 'cawg.metadata')
	const cawgMetadataValue = cawgMetadataData?.[key]
	return cawgMetadataValue
}

/**
 * Gets the first metadata assertion with an XMP metadata value (i.e. dc:creator)
 * C2PA 2.x uses c2pa.metadata, CAWG uses cawg.metadata and earlier C2PA versions use stds.iptc
 * @function
 * @param data - C2paManifest entry
 * @param key - Prefixed metadata value key
 * @return Metadata assertion
 */
export const getMetadataAssertion = (data: C2paManifest | null | undefined, key: string): ManifestAssertion | undefined =>
	[
		getAssertion(data, 'c2pa.metadata'),
		getAssertion(data, 'cawg.metadata'),
		getAssertion(data, 'stds.iptc', true),
	].find(assertion =>
		(assertion?.data as Record<string, unknown> | undefined)?.[key] !== undefined
	)

/////////////// Resources ///////////////

/**
 * Trims any bytes before an SVG's XML declaration or root element
 * c2pa-web can return an SVG stored in a data box with the manifest store's bytes before it (i.e. a generator icon)
 * @function
 * @param bytes - Resource bytes
 * @return SVG bytes
 */
export const trimSvgBytes = (bytes: Uint8Array): Uint8Array => {
	// Single-byte decoding keeps text indexes equal to byte indexes
	const text = new TextDecoder('latin1').decode(bytes)
	const svgIndex = text.indexOf('<svg')
	if (svgIndex <= 0) return bytes
	const xmlIndex = text.lastIndexOf('<?xml', svgIndex)
	const startIndex = xmlIndex >= 0 ? xmlIndex : svgIndex
	return startIndex > 0 ? bytes.subarray(startIndex) : bytes
}

/**
 * Converts JUMBF URI to blob URL for IMG src
 * @function
 * @param reader - C2PA reader instance
 * @param identifier - JUMBF URI string
 * @param format - Image format
 * @return Image blob URL
 */
export const convertJumbfToBlobUrl = async (reader: Reader | null | undefined, identifier: string | null | undefined, format: string | null | undefined): Promise<string | null> => {
	if (!reader || !identifier || !format) return null
	try {
		const bytes = await reader.resourceToBytes(identifier)
		if (bytes) {
			const resourceBytes = format === 'image/svg+xml' ? trimSvgBytes(bytes) : bytes
			const blob = new Blob([resourceBytes as BlobPart], { type: format })
			return URL.createObjectURL(blob)
		}
		return null
	} catch (error) {
		console.error('Failed to convert JUMBF to blob URL:', error)
		return null
	}
}
