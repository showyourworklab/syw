import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { VARIANT_DEFAULT } from 'syw-common/constants/ui'
import { SywEvent, reportEvent } from 'syw-common/helpers/ui'
import type { Manifest } from 'syw-common/types/data'
import type { MapOptions, EventDetail, EventHandler, EventType, UiState } from 'syw-common/types/ui'
import { UiContext } from '$src/context/ui'
import { useDataContext } from '$src/context/data'
import type { ImageAttrs } from '../types'

interface UiProviderProps extends Pick<Partial<UiState<ImageAttrs>>, 'variant' | 'imageAttrs'> {
	children: ReactNode
}

const UiProvider = ({
	variant = VARIANT_DEFAULT,
	imageAttrs = {},
	children
}: UiProviderProps) => {
	const [elem, setElem] = useState<HTMLElement | null>(null)
	const [mapOptions, setMapOptions] = useState<MapOptions>(null)
	const [isProvenanceOpen, setIsProvenanceOpen] = useState(false)
	const [isExplainerOpen, setIsExplainerOpen] = useState(false)
	const [openManifests, setOpenManifests] = useState<Record<string, Manifest>>({})
	// Refs mirror the open states so several calls in one handler see the latest value,
	// and each open/close event is only reported when the state actually changes
	const isProvenanceOpenRef = useRef(false)
	const isExplainerOpenRef = useRef(false)
	const openManifestsRef = useRef<Record<string, Manifest>>({})
	const eventHandler = useRef<EventHandler | null>(null)
	const data = useDataContext()
	const dataRef = useRef(data)
	dataRef.current = data

	// Set together with elem so events in the same commit dispatch on it
	const elemRef = useRef<HTMLElement | null>(null)
	const setElemAndRef = useCallback((value: HTMLElement | null) => {
		elemRef.current = value
		setElem(value)
	}, [])

	const handleEvent = (type: EventType, event: unknown, detail: EventDetail = {}) => {
		const sywEvent = new SywEvent(type, { data: dataRef.current, originalEvent: event, ...detail })
		reportEvent(sywEvent, elemRef.current, eventHandler.current)
	}
	const updateOpenManifests = (manifests: Record<string, Manifest>) => {
		openManifestsRef.current = manifests
		setOpenManifests(manifests)
	}
	const openExplainer = (event?: unknown) => {
		if(isExplainerOpenRef.current) return
		isExplainerOpenRef.current = true
		setIsExplainerOpen(true)
		handleEvent("explainer.open", event)
	}
	const closeExplainer = (event?: unknown) => {
		if(!isExplainerOpenRef.current) return
		isExplainerOpenRef.current = false
		setIsExplainerOpen(false)
		handleEvent("explainer.close", event)
	}
	const openManifest = (event: unknown, manifest: Manifest) => {
		const key = String(manifest.id)
		if(key in openManifestsRef.current) return
		updateOpenManifests({ ...openManifestsRef.current, [key]: manifest })
		handleEvent("manifest.open", event, { manifest })
	}
	const closeManifest = (event: unknown, manifest: Manifest) => {
		const { [String(manifest.id)]: closed, ...rest } = openManifestsRef.current
		if(!closed) return
		updateOpenManifests(rest)
		handleEvent("manifest.close", event, { manifest })
	}
	const openProvenance = (event?: unknown) => {
		if(isProvenanceOpenRef.current) return
		isProvenanceOpenRef.current = true
		setIsProvenanceOpen(true)
		handleEvent("provenance.open", event)
	}
	// Closes the explainer and open manifests with it, reporting each with the same event
	const closeProvenance = (event?: unknown) => {
		if(!isProvenanceOpenRef.current) return
		isProvenanceOpenRef.current = false
		setIsProvenanceOpen(false)
		handleEvent("provenance.close", event)
		closeExplainer(event)
		Object.values(openManifestsRef.current).forEach(manifest => closeManifest(event, manifest))
	}

	return (
		<UiContext.Provider
			value={{
				elem,
				variant,
				mapOptions,
				imageAttrs,
				isProvenanceOpen,
				isExplainerOpen,
				openManifests,
				setElem: setElemAndRef,
				setMapOptions,
				openProvenance,
				closeProvenance,
				openExplainer,
				closeExplainer,
				openManifest,
				closeManifest,
				handleEvent,
				eventHandler,
			}}
		>
			{children}
		</UiContext.Provider>
	)
}

export default UiProvider
