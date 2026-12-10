import { getContext, setContext } from 'svelte'
import { writable, get } from 'svelte/store'
import { MediaQuery } from 'svelte/reactivity'
import { MEDIA_QUERIES, VARIANT_DEFAULT } from 'syw-common/constants/ui'
import { SywEvent, reportEvent } from 'syw-common/helpers/ui'
import type { Manifest, MediaData } from 'syw-common/types/data'
import type { ImageAttrs } from '$lib/types.js'
import type { MapOptions, MediaQueryKey, EventDetail, EventHandler, EventType, Variant } from 'syw-common/types/ui'

const UI_CONTEXT_KEY = Symbol('ui')

/**
 * Whether a named media query currently matches, read from its current value
 * @param key - Media query name, like 'sm'
 * @return Media query, false when rendered on the server
 */
export const useMediaQuery = (key: MediaQueryKey) => new MediaQuery(MEDIA_QUERIES[key], false)

export default function createUiStore(initialImageAttrs: ImageAttrs = {}, getData: () => MediaData) {

	const elem = writable<HTMLElement | null>(null)
	const variant = writable<Variant | string>(VARIANT_DEFAULT)
	const mapOptions = writable<MapOptions>(null)
	const imageAttrs = writable<ImageAttrs>(initialImageAttrs)
	const isProvenanceOpen = writable(false)
	const isExplainerOpen = writable(false)
	const openManifests = writable<Record<string, Manifest>>({})
	const eventHandler = writable<EventHandler | null>(null)

	const setElem = (value: HTMLElement | null) => {
		elem.set(value)
	}

	const setVariant = (value: Variant | string) => {
		variant.set(value)
	}

	const setMapOptions = (value: MapOptions) => {
		mapOptions.set(value)
	}

	const setImageAttrs = (value: ImageAttrs) => {
		imageAttrs.set(value)
	}

	const handleEvent = (type: EventType, event: unknown, detail: EventDetail = {}) => {
		const sywEvent = new SywEvent(type, { data: getData(), originalEvent: event, ...detail })
		reportEvent(sywEvent, get(elem), get(eventHandler))
	}

	// Each open/close event is only reported when the state actually changes
	const openExplainer = (event?: unknown) => {
		if(get(isExplainerOpen)) return
		isExplainerOpen.set(true)
		handleEvent("explainer.open", event)
	}
	const closeExplainer = (event?: unknown) => {
		if(!get(isExplainerOpen)) return
		isExplainerOpen.set(false)
		handleEvent("explainer.close", event)
	}

	const openManifest = (event: unknown, manifest: Manifest) => {
		const key = String(manifest.id)
		if(key in get(openManifests)) return
		openManifests.set({ ...get(openManifests), [key]: manifest })
		handleEvent("manifest.open", event, { manifest })
	}
	const closeManifest = (event: unknown, manifest: Manifest) => {
		const { [String(manifest.id)]: closed, ...rest } = get(openManifests)
		if(!closed) return
		openManifests.set(rest)
		handleEvent("manifest.close", event, { manifest })
	}

	const openProvenance = (event?: unknown) => {
		if(get(isProvenanceOpen)) return
		isProvenanceOpen.set(true)
		handleEvent("provenance.open", event)
	}
	// Closes the explainer and open manifests with it, reporting each with the same event
	const closeProvenance = (event?: unknown) => {
		if(!get(isProvenanceOpen)) return
		isProvenanceOpen.set(false)
		handleEvent("provenance.close", event)
		closeExplainer(event)
		Object.values(get(openManifests)).forEach(manifest => closeManifest(event, manifest))
	}

	const setEventHandler = (val: EventHandler | null) => {
		eventHandler.set(val)
	}

	return {
		elem,
		variant,
		mapOptions,
		imageAttrs,
		isProvenanceOpen,
		isExplainerOpen,
		openManifests,
		eventHandler,
		setElem,
		setVariant,
		setMapOptions,
		setImageAttrs,
		openProvenance,
		closeProvenance,
		openExplainer,
		closeExplainer,
		openManifest,
		closeManifest,
		setEventHandler,
		handleEvent,
	}
}

export type UiStore = ReturnType<typeof createUiStore>

export const setUiContext = (store: UiStore) => setContext(UI_CONTEXT_KEY, store)
export const getUiContext = () => getContext<UiStore>(UI_CONTEXT_KEY)
