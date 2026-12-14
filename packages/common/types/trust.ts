import type { TrustSettings } from '@contentauth/c2pa-web'
import type { FallbackTrustKey, IntegrityKey, TrustKey } from './data.js'
import type { TRUST_LIST_SCOPES, TRUST_LIST_SOURCES, TRUST_LIST_TYPES } from '../constants/trust.js'

export type TrustListKey = keyof typeof TRUST_LIST_SOURCES
export type TrustListType = typeof TRUST_LIST_TYPES[keyof typeof TRUST_LIST_TYPES]
export type TrustListScope = typeof TRUST_LIST_SCOPES[keyof typeof TRUST_LIST_SCOPES]

export interface TrustListSource {
	type: TrustListType
	scopes: TrustListScope[]
	// Fetched by browsers and when updating the bundled copy
	url?: string
	// Where the bundled copy comes from, only fetched when updating it, for sources that are frozen or have no CORS headers
	sourceUrl?: string
	// Bundled copy, only imported when it's needed
	fallback?: () => Promise<{ default: string }>
	// Trust level given by the list, only checked when content isn't trusted by the official lists or those of an earlier level
	level?: FallbackTrustKey
}

export type TrustListSettings = Pick<TrustSettings, TrustListType | 'trustConfig'>

// Status codes of a manifest with the trust lists of each fallback trust level
export type FallbackStatusCodes<T> = Partial<Record<FallbackTrustKey, T | null>>

export interface ManifestValidation {
	integrity: IntegrityKey
	// Null when integrity isn't valid
	signer: TrustKey | null
}
