import type { ComponentPropsWithoutRef } from 'react'
import type { EmbedProps } from 'syw-common/types/embed'

export type ImageAttrs = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'>

export interface ReactProps extends EmbedProps, Omit<ComponentPropsWithoutRef<'div'>, 'children' | keyof EmbedProps> {
	imageAttrs?: ImageAttrs
}
