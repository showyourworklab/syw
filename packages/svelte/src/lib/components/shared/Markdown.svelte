<script lang="ts">
	import { onMount } from 'svelte'
	import { classNames } from 'syw-common/helpers/ui'
	import { convertMarkupToSafeHtml, convertMarkupToText } from 'syw-common/helpers/markdown'
	import type { MarkdownProps } from 'syw-common/types/components'

	const {
		content,
		tag = 'div',
		class: className,
	}: Pick<MarkdownProps, 'content'> & { tag?: string, class?: string | null } = $props()

	let mounted = $state(false)
	onMount(() => {
		mounted = true
	})

	const html = $derived(mounted ? convertMarkupToSafeHtml(content) : '')
	// Plain text until the HTML is ready, so the content shows even if this never mounts
	const text = $derived(html ? '' : convertMarkupToText(content))
</script>

{#if html}
	<svelte:element
		this={tag}
		class={classNames('Markdown', className)}
	>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- sanitized by convertMarkupToSafeHtml -->
		{@html html}
	</svelte:element>
{:else if text}
	<svelte:element
		this={tag}
		class={classNames('Markdown', className)}
	>
		{text}
	</svelte:element>
{/if}
