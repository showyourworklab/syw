import type { HTMLAttributes, HTMLImgAttributes } from 'svelte/elements'
import type { EmbedProps } from 'syw-common/types/embed'

export type ImageAttrs = Omit<HTMLImgAttributes, 'src' | 'alt'>

export interface SvelteProps extends EmbedProps, Omit<HTMLAttributes<HTMLDivElement>, 'class' | keyof EmbedProps> {
	class?: string | null
	imageAttrs?: ImageAttrs
}
