import type { VARIANT_KEYS, SYW_ICONS, MEDIA_QUERIES } from '#constants/ui'
import type { ManifestContentTabKey, ManifestDetailKey } from './components.js'
import type { IntegrityKey, TrustKey, DetailTrustKey, Manifest, ManifestAction, ManifestTypeKey, MediaData } from './data.js'

export type Variant = typeof VARIANT_KEYS[number]

export type MapOptions = Record<string, unknown> | null

// Attributes for the <img> element, narrowed by the react and svelte packages to their own ImageAttrs
export type ImageAttrs = Record<string, unknown>

export type MediaQueryKey = keyof typeof MEDIA_QUERIES

export type SywIconNode = [
	elementName: 'circle' | 'ellipse' | 'g' | 'line' | 'path' | 'polygon' | 'polyline' | 'rect',
	attrs: Record<string, string>
][]

export type SywIconType = keyof typeof SYW_ICONS

// Icons shown next to Detail titles, keyed by the detail they label
export type ManifestDetailIconKey = 'timestamp' | 'producer' | 'signator' | 'location' | 'actions' | 'identity'

// Icons shown next to ManifestSection titles
export type ManifestSectionIconKey = 'section_identity' | 'section_primary' | 'section_trust'

// Icons shown in the manifest content tab triggers
export type ManifestTabIconKey = 'tab_info' | 'tab_image'

export type LucideIconType = IntegrityKey | TrustKey | DetailTrustKey | ManifestTypeKey | ManifestDetailIconKey | ManifestSectionIconKey | ManifestTabIconKey | 'missing' | 'up' | 'down' | 'close' | 'info' | 'external'

export type IconType = LucideIconType | SywIconType

export interface UiState<TImageAttrs = ImageAttrs> {
	variant: Variant | string
	elem: HTMLElement | null
	mapOptions: MapOptions
	imageAttrs: TImageAttrs
	isProvenanceOpen: boolean
	isExplainerOpen: boolean
	openManifests: Record<string, Manifest>
}

export type EventType =
	| 'provenance.open'
	| 'provenance.close'
	| 'explainer.open'
	| 'explainer.close'
	| 'manifest.open'
	| 'manifest.close'
	| 'manifest.tab.change'
	| 'manifest.detail.open'
	| 'manifest.detail.close'
	| 'manifest.action.open'
	| 'manifest.action.close'
	| 'link.click'
	| C2paEventType

// Fired when reading the media's C2PA data starts and when it finishes
export type C2paEventType =
	| 'c2pa.load'
	| 'c2pa.ready'
	| 'c2pa.empty'
	| 'c2pa.error'

// Where a link is, set on it or a wrapper as data-syw-link
export type LinkKey = 'verify' | 'identity' | 'explainer' | 'caption'

// Passed to onEvent and dispatched on the embed's root element, created by the SywEvent class in helpers
export interface SywEvent extends Event {
	readonly type: EventType
	// The embed's media and its C2PA data when the event fired
	readonly data: MediaData
	// The browser event behind the change, like a click or keydown
	readonly originalEvent?: Event
	// The manifest's index in data.manifests
	readonly manifestIndex?: number
	// The action's index in data.manifests[manifestIndex].actions.value
	readonly actionIndex?: number
	readonly tabKey?: ManifestContentTabKey
	readonly detailKey?: ManifestDetailKey
	readonly href?: string
	readonly linkKey?: LinkKey
}

export type EventHandler = (event: SywEvent) => void

// What an event is about, besides its type and the browser event behind it
export interface EventDetail {
	manifest?: Manifest
	action?: ManifestAction
	tabKey?: ManifestContentTabKey
	detailKey?: ManifestDetailKey
	href?: string
	linkKey?: LinkKey
}
