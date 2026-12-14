import type { Settings, TrustSettings } from '@contentauth/c2pa-web'
import type { TrustListSource } from '#types/trust'
import { TRUST_KEYS } from '#constants/data'

// Shared across every bundle on the page so each list is fetched once
export const TRUST_LIST_REQUESTS_KEY = Symbol.for('syw.trustListRequests')
// Milliseconds before a trust list request falls back to its bundled copy
export const TRUST_LIST_FETCH_TIMEOUT = 5000
// Keys match c2pa-web's `Settings`
export const TRUST_LIST_SCOPES = {
	// C2PA claim signatures
	C2PA: 'trust',
	// CAWG identity assertion signatures
	CAWG: 'cawgTrust',
} as const satisfies Record<string, keyof Settings>
// Keys match c2pa-web's `TrustSettings`
export const TRUST_LIST_TYPES = {
	// CA certificates
	TRUST_ANCHORS: 'trustAnchors',
	// CA certificates, reported as "User" anchors
	USER_ANCHORS: 'userAnchors',
	// End-entity (signer) certificates
	ALLOWED_LIST: 'allowedList',
	// Extended Key Usages (EKUs) accepted for signers, as a .cfg file of OIDs
	TRUST_CONFIG: 'trustConfig',
} as const satisfies Record<string, keyof TrustSettings>
export const TRUST_LIST_SOURCES = {
	// CA certificates of the official C2PA trust list
	// https://github.com/c2pa-org/conformance-public/tree/main/trust-list
	'c2pa': {
		type: TRUST_LIST_TYPES.TRUST_ANCHORS,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		url: 'https://raw.githubusercontent.com/c2pa-org/conformance-public/main/trust-list/C2PA-TRUST-LIST.pem',
		fallback: () => import('#trustlists/c2pa')
	},
	// CA certificates of time-stamp authorities on the official C2PA trust list, joined with the trust anchors as the CAI Verify site does
	// https://github.com/contentauth/verify-site/blob/main/src/lib/sdk.ts
	'c2pa-tsa': {
		type: TRUST_LIST_TYPES.TRUST_ANCHORS,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		url: 'https://raw.githubusercontent.com/c2pa-org/conformance-public/main/trust-list/C2PA-TSA-TRUST-LIST.pem',
		fallback: () => import('#trustlists/c2pa-tsa')
	},
	// CA certificates of the interim trust list, frozen since January 1, 2026, only checked when content isn't trusted by the lists above.
	// Bundled only, from the CAI Verify site's repository
	// https://opensource.contentauthenticity.org/docs/conformance/trust-lists#interim-trust-list
	'c2pa-interim': {
		type: TRUST_LIST_TYPES.USER_ANCHORS,
		level: TRUST_KEYS.TRUSTED_LEGACY,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		sourceUrl: 'https://raw.githubusercontent.com/contentauth/verify-site/main/static/trust/anchors.pem',
		fallback: () => import('#trustlists/c2pa-interim')
	},
	// End-entity (signer) certificates of the interim trust list
	'c2pa-interim-allowed': {
		type: TRUST_LIST_TYPES.ALLOWED_LIST,
		level: TRUST_KEYS.TRUSTED_LEGACY,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		sourceUrl: 'https://raw.githubusercontent.com/contentauth/verify-site/main/static/trust/allowed.pem',
		fallback: () => import('#trustlists/c2pa-interim-allowed')
	},
	// CA certificates of Sony cameras, published by Sony and including its QA certificates, only checked when content isn't trusted by the lists above.
	// Bundled only, since the source has no CORS headers
	'sony': {
		type: TRUST_LIST_TYPES.USER_ANCHORS,
		level: TRUST_KEYS.TRUSTED_VENDOR,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		sourceUrl: 'https://imagevalidation.authenticity.sony.net/trust/sony.pem',
		fallback: () => import('#trustlists/sony')
	},
	// Verified News Publishers certificates, for C2PA claim signatures and CAWG identity assertions
	// https://trust.iptc.org
	'iptc': {
		type: TRUST_LIST_TYPES.ALLOWED_LIST,
		scopes: [TRUST_LIST_SCOPES.C2PA, TRUST_LIST_SCOPES.CAWG],
		url: 'https://trust.iptc.org/end-entity-list.pem',
		fallback: () => import('#trustlists/iptc')
	},
	// Verified News Publishers claim signing certificates from the C2PA Conformance Program, for C2PA claim signatures only
	'iptc-claim-signing': {
		type: TRUST_LIST_TYPES.ALLOWED_LIST,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		url: 'https://trust.iptc.org/claim-signing-list.pem'
	},
	// CA certificates of Verified News Publishers, for CAWG identity assertions under the interim trust model
	// https://cawg.io/identity/1.4/#interim-trust-model
	'iptc-anchors': {
		type: TRUST_LIST_TYPES.TRUST_ANCHORS,
		scopes: [TRUST_LIST_SCOPES.CAWG],
		url: 'https://trust.iptc.org/anchor-list.pem'
	},
	// Mozilla Root Store CA certificates with the Email (S/MIME) trust bit, for CAWG identity assertions under the interim trust model, until December 31, 2027.
	// Bundled only, since the source has no CORS headers
	// https://cawg.io/identity/1.4/#interim-trust-model
	'mozilla-smime': {
		type: TRUST_LIST_TYPES.TRUST_ANCHORS,
		scopes: [TRUST_LIST_SCOPES.CAWG],
		sourceUrl: 'https://ccadb.my.salesforce-sites.com/mozilla/IncludedRootsPEMTxt?TrustBitsInclude=Email',
		fallback: () => import('#trustlists/mozilla-smime')
	},
	// EKUs recommended by the Content Authenticity Initiative, matching the C2PA SDK's defaults.
	// Requested from where contentcredentials.org/trust/store.cfg redirects, since the redirect has no CORS headers.
	// Deployed from https://github.com/contentauth/verify-site/blob/main/static/trust/store.cfg
	// https://opensource.contentauthenticity.org/docs/conformance/trust-lists
	'cai-store': {
		type: TRUST_LIST_TYPES.TRUST_CONFIG,
		scopes: [TRUST_LIST_SCOPES.C2PA],
		url: 'https://verify.contentauthenticity.org/trust/store.cfg',
		fallback: () => import('#trustlists/cai-store')
	},
	// EKUs accepted for CAWG identity assertions: id-kp-documentSigning, plus id-kp-emailProtection under the interim trust model until December 31, 2027
	// https://cawg.io/identity/1.4/#interim-trust-model
	'cawg-store': {
		type: TRUST_LIST_TYPES.TRUST_CONFIG,
		scopes: [TRUST_LIST_SCOPES.CAWG],
		fallback: () => import('#trustlists/cawg-store')
	}
} satisfies Record<string, TrustListSource>
// Validation codes of a trusted claim signature and CAWG identity
export const TRUSTED_CODES = {
	CLAIM: 'signingCredential.trusted',
	IDENTITY: 'cawg.x509.credential.trusted',
} as const
// Validation codes of an expired claim signing certificate, without a trusted time-stamp showing it was valid when signed, and an identity signed outside its certificate's validity
// https://spec.c2pa.org/specifications/specifications/2.2/ux/UX_Recommendations.html
export const EXPIRED_CODES = {
	CLAIM: 'signingCredential.expired',
	IDENTITY: 'cawg.x509.signature.outside_validity',
} as const
// Validation codes of a claim signature's time-stamp
export const TIMESTAMP_CODES = {
	TRUSTED: 'timeStamp.trusted',
	UNTRUSTED: 'timeStamp.untrusted',
	INVALID: [
		'timeStamp.mismatch',
		'timeStamp.outsideValidity',
		'timeStamp.malformed'
	] as string[],
} as const
// Validation codes of an untrusted but otherwise valid signature, time-stamp or identity
export const UNTRUSTED_CODES: string[] = [
	'signingCredential.untrusted',
	EXPIRED_CODES.CLAIM,
	EXPIRED_CODES.IDENTITY,
	TIMESTAMP_CODES.UNTRUSTED,
	'cawg.x509.credential.untrusted',
	// Identity claims aggregators have no trust list yet, so their identities are always untrusted
	// https://cawg.io/identity/1.4/
	'cawg.ica.untrusted_issuer',
]
// Assertion label prefix of CAWG identity assertions
export const CAWG_IDENTITY_LABEL = 'cawg.identity'
// Verified identity types of identity claims aggregation identities
// https://cawg.io/identity/1.4/#ica-vc-credentialsubject-verifiedidentity-type
export const CAWG_VERIFIED_IDENTITY_TYPES = {
	SOCIAL_MEDIA: 'cawg.social_media',
	DOCUMENT_VERIFICATION: 'cawg.document_verification',
} as const
