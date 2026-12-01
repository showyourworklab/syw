import { useMemo, useSyncExternalStore } from 'react'
import { classNames } from 'syw-common/helpers/ui'
import { convertMarkupToSafeHtml, convertMarkupToText } from 'syw-common/helpers/markdown'
import type { MarkdownProps } from 'syw-common/types/components'

const subscribe = () => () => {}

function Markdown({
	content,
	tag = 'div',
	className
}: MarkdownProps) {
	// False only on the server and while hydrating, so a browser-only render has the HTML from its first paint
	const mounted = useSyncExternalStore(subscribe, () => true, () => false)

	const html = useMemo(() =>
		mounted ? convertMarkupToSafeHtml(content) : ''
	, [mounted, content])

	// Plain text until the HTML is ready, so the content shows even if this never mounts
	const text = useMemo(() =>
		html ? '' : convertMarkupToText(content)
	, [html, content])

	const Tag = tag as keyof JSX.IntrinsicElements

	if(!html) return text ? (
		<Tag
			key="text"
			className={classNames('Markdown', className)}
		>
			{text}
		</Tag>
	) : null

	return (
		<Tag
			key="html"
			className={classNames('Markdown', className)}
			dangerouslySetInnerHTML={{ __html: html }}
		/>
	)
}

export default Markdown
