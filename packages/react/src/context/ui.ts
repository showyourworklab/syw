import { createContext, useContext } from 'react'
import type { MutableRefObject } from 'react'
import { VARIANT_DEFAULT } from 'syw-common/constants/ui';
import type { Manifest } from 'syw-common/types/data'
import type { UiState, EventDetail, EventHandler, EventType } from 'syw-common/types/ui'
import type { ImageAttrs } from '../types'

interface UiContextValue extends UiState<ImageAttrs> {
	setElem: (elem: HTMLElement | null) => void
	setMapOptions: (options: Record<string, unknown> | null) => void
	openProvenance: (event?: unknown) => void
	closeProvenance: (event?: unknown) => void
	openExplainer: (event?: unknown) => void
	closeExplainer: (event?: unknown) => void
	openManifest: (event: unknown, manifest: Manifest) => void
	closeManifest: (event: unknown, manifest: Manifest) => void
	handleEvent: (type: EventType, event: unknown, detail?: EventDetail) => void
	eventHandler: MutableRefObject<EventHandler | null>
}

const UiContext = createContext<UiContextValue>({
	variant: VARIANT_DEFAULT,
	elem: null,
	mapOptions: {},
	imageAttrs: {},
	isProvenanceOpen: false,
	isExplainerOpen: false,
	openManifests: {},
	setElem: () => {},
	setMapOptions: () => {},
	openProvenance: () => {},
	closeProvenance: () => {},
	openExplainer: () => {},
	closeExplainer: () => {},
	openManifest: () => {},
	closeManifest: () => {},
	handleEvent: () => {},
	eventHandler: { current: null },
});

const useUiContext = () => useContext(UiContext)

export { UiContext, useUiContext }
