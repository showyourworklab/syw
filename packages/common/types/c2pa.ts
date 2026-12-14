import type { Manifest as C2paManifest, ManifestStore } from '@contentauth/c2pa-types'
import type { C2pa, Config } from '@contentauth/c2pa-web'
import type { FallbackTrustKey } from './data.js'

export type { C2pa }

export type { C2paManifest }

export type C2paOptions = Partial<Config>

export interface C2paProvenance {
	manifestStore: ManifestStore
	// Read again with the trust lists of each fallback trust level when the manifest store isn't trusted
	fallbackManifestStores?: Partial<Record<FallbackTrustKey, ManifestStore>>
}
