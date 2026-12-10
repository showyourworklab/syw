// Relative imports on purpose: tsc copies them into the published .d.ts files, which can't resolve the $src alias
import SywReact from './SywReact'
import { parseSywData as parseSywDataInternal, disposeSywData } from 'syw-common/helpers/data'
import type { SywData } from 'syw-common/types/data'
import type { ReactProps, ImageAttrs } from './types'

const parseSywData = (
	src: string,
	options?: {
		c2paOptions?: ReactProps['c2paOptions']
		mediaType?: ReactProps['mediaType']
		__manifestOverrides?: ReactProps['__manifestOverrides']
	}
): Promise<SywData> => parseSywDataInternal(src, options)

// Public types are prefixed with `Syw`
export type {
	ReactProps as SywReactProps,
	ImageAttrs as SywImageAttrs
}
export type {
	SywEvent,
	EventType as SywEventType,
	EventHandler as SywEventHandler,
	LinkKey as SywLinkKey,
	Variant as SywVariant,
	MapOptions as SywMapOptions
} from 'syw-common/types/ui'
export type {
	SywData,
	MediaData as SywMediaData,
	MediaType as SywMediaType
} from 'syw-common/types/data'
export type {
	C2paOptions as SywC2paOptions
} from 'syw-common/types/c2pa'
export {
	SywReact as default,
	SywReact,
	parseSywData,
	disposeSywData
}
