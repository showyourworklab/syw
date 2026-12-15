<script lang="ts">
	import type { Snippet } from 'svelte'
	import { classNames } from 'syw-common/helpers/ui'
	import type { ToggleProps } from 'syw-common/types/components'
	import Icon from '$lib/components/shared/Icon.svelte'

	let {
		open,
		onToggle,
		icon,
		caret = true,
		controls,
		hasPopup = false,
		label,
		disabled,
		className,
		ref = $bindable(null),
		children
	}: ToggleProps & {
		ref?: HTMLButtonElement | null
		children?: Snippet
	} = $props()
</script>

<button
	bind:this={ref}
	type='button'
	aria-expanded={open}
	aria-controls={controls ?? undefined}
	aria-haspopup={hasPopup ? 'dialog' : undefined}
	aria-label={label ?? undefined}
	{disabled}
	class={classNames(
		'Toggle',
		open ? 'Toggle_open' : null,
		className,
	)}
	onclick={onToggle}
>
	{#if icon}
		<Icon
			type={icon}
			className={classNames('ToggleIcon')}
		/>
	{/if}
	<span
		class={classNames('ToggleLabel')}
	>
		{@render children?.()}
	</span>
	{#if caret}
		<span
			class={classNames('ToggleCaret')}
		>
			<Icon
				type={open ? 'up' : 'down'}
				className={classNames('ToggleCaretIcon')}
			/>
		</span>
	{/if}
</button>
