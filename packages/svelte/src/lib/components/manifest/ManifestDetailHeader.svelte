<script lang="ts">
	import type { Snippet } from 'svelte'
	import { classNames } from 'syw-common/helpers/ui'
	import type { ManifestDetailHeaderProps } from 'syw-common/types/components'
	import Icon from '$lib/components/shared/Icon.svelte'
	import Toggle from '$lib/components/shared/Toggle.svelte'

	const {
		open,
		title,
		titleIcon,
		value,
		prompt,
		onToggle,
		className,
	}: ManifestDetailHeaderProps & { value?: string | Snippet | null } = $props()
</script>

{#snippet content()}
	<span
		class={classNames('ManifestDetailTitle')}
	>
		{#if titleIcon}
			<Icon
				type={titleIcon}
				className={classNames('ManifestDetailTitleIcon')}
			/>
		{/if}
		<span
			class={classNames('ManifestDetailTitleText')}
		>
			{title}
		</span>
	</span>
	<span
		class={classNames('ManifestDetailValue')}
	>
		<span
			class={classNames('ManifestDetailValueText')}
		>
			{#if typeof value === 'function'}
				{@render value()}
			{:else}
				{value}
			{/if}
		</span>
	</span>
	{#if prompt}
		<span
			class={classNames('ManifestDetailPrompt')}
		>
			{open ? prompt.hide : prompt.show}
		</span>
	{/if}
{/snippet}

{#if onToggle}
	<Toggle
		open={!!open}
		onToggle={onToggle}
		className={classNames(
			'ManifestDetailHeader',
			'ManifestDetailToggle',
			className,
		)}
	>
		{@render content()}
	</Toggle>
{:else}
	<div
		class={classNames(
			'ManifestDetailHeader',
			className,
		)}
	>
		{@render content()}
	</div>
{/if}
