import { getContext, setContext } from 'svelte'
import { get, writable } from 'svelte/store'
import { SYW_DATA_DEFAULT } from 'syw-common/constants/data'
import { resolveMediaType } from 'syw-common/helpers/data'
import type { SywData, MediaData } from 'syw-common/types/data'

const DATA_CONTEXT_KEY = Symbol('data')

export default function createDataStore(initial: Partial<Pick<MediaData, 'src' | 'alt' | 'caption' | 'byline' | 'mediaType'>> = {}) {
	const src = writable<MediaData['src']>(initial.src ?? null)
	const alt = writable<MediaData['alt']>(initial.alt ?? null)
	const caption = writable<MediaData['caption']>(initial.caption ?? null)
	const byline = writable<MediaData['byline']>(initial.byline ?? null)
	const phase = writable(SYW_DATA_DEFAULT.phase)
	const types = writable(SYW_DATA_DEFAULT.types)
	const manifests = writable(SYW_DATA_DEFAULT.manifests)
	const mediaType = writable(resolveMediaType(initial.src, initial.mediaType))
	const provenance = writable(SYW_DATA_DEFAULT.provenance)
	const reader = writable(SYW_DATA_DEFAULT.reader)
	const error = writable(SYW_DATA_DEFAULT.error)

	const setSrc = (val: MediaData['src']) => src.set(val)
	const setAlt = (val: MediaData['alt']) => alt.set(val)
	const setCaption = (val: MediaData['caption']) => caption.set(val)
	const setByline = (val: MediaData['byline']) => byline.set(val)
	const setPhase = (val: SywData['phase']) => phase.set(val)
	const setTypes = (val?: SywData['types'] | null) => types.set(val ?? [])
	const setMediaType = (val: SywData['mediaType']) => mediaType.set(val)
	const setManifests = (val?: SywData['manifests'] | null) => manifests.set(val ?? [])
	const setProvenance = (val?: SywData['provenance'] | null) => provenance.set(val ?? null)
	const setReader = (val?: SywData['reader'] | null) => reader.set(val ?? null)
	const setError = (val?: SywData['error'] | null) => error.set(val ?? null)

	const setSywData = (sywData: SywData = SYW_DATA_DEFAULT) => {
		setPhase(sywData.phase)
		setManifests(sywData.manifests)
		setTypes(sywData.types)
		setMediaType(sywData.mediaType)
		setProvenance(sywData.provenance)
		setReader(sywData.reader)
		setError(sywData.error)
	}

	// The media and its C2PA data as they are now
	const getData = (): MediaData => ({
		phase: get(phase),
		types: get(types),
		mediaType: get(mediaType),
		manifests: get(manifests),
		provenance: get(provenance),
		reader: get(reader),
		error: get(error),
		src: get(src),
		alt: get(alt),
		caption: get(caption),
		byline: get(byline),
	})

	return {
		src,
		alt,
		caption,
		byline,
		phase,
		types,
		manifests,
		mediaType,
		provenance,
		reader,
		error,
		setSrc,
		setAlt,
		setCaption,
		setByline,
		setPhase,
		setTypes,
		setManifests,
		setMediaType,
		setProvenance,
		setReader,
		setError,
		setSywData,
		getData
	}
}

export type DataStore = ReturnType<typeof createDataStore>

export const setDataContext = (store: DataStore) => setContext(DATA_CONTEXT_KEY, store)
export const getDataContext = () => getContext<DataStore>(DATA_CONTEXT_KEY)
