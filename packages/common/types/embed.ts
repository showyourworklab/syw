import type { C2paOptions } from './c2pa.js'
import type { MediaType } from './data.js'
import type { DemoProps } from './demo.js'
import type { MapOptions, EventHandler, Variant } from './ui.js'

export interface EmbedProps extends DemoProps {
	locale?: string
	src: string
	alt?: string
	caption?: string
	byline?: string
	mediaType?: MediaType
	variant?: Variant | string
	c2paOptions?: C2paOptions
	mapOptions?: MapOptions
	onEvent?: EventHandler
}
