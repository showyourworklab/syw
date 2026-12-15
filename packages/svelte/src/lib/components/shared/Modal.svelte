<script lang="ts">
	import { Dialog } from '@ark-ui/svelte/dialog'
	import { classNames, createOpenChangeEvents } from 'syw-common/helpers/ui'
	import type { ModalProps } from 'syw-common/types/components'
	import { getI18nContext } from '$lib/store/i18n.js'
	import Icon from '$lib/components/shared/Icon.svelte'

	let {
		open = false,
		title,
		description,
		onOpenChange,
		className,
		children
	}: ModalProps = $props()

	const { locale, getText } = getI18nContext()

	// Ark's onOpenChange has no DOM event, so remember the one that caused the change
	const openChangeEvents = createOpenChangeEvents()
	const handleOpenChange = (event: { open: boolean }) => {
		onOpenChange(event.open, openChangeEvents.take())
	}
</script>

<Dialog.Root
	open={open}
	modal={false}
	lazyMount={true}
	closeOnInteractOutside={true}
	onOpenChange={handleOpenChange}
	onEscapeKeyDown={openChangeEvents.record}
	onInteractOutside={openChangeEvents.record}
>
	<Dialog.Backdrop
		class={classNames('ModalBackdrop')}
	/>
	<Dialog.Positioner
		class={classNames('ModalPositioner')}
	>
		<Dialog.Content
			onclickcapture={openChangeEvents.record}
			onpointerdowncapture={openChangeEvents.record}
			class={classNames(
				className,
				'ModalContent'
			)}
		>
			<div
				class={classNames('ModalContentBox')}
			>
				{#if title}
					<hgroup
						class={classNames('ModalContentHeader')}
					>
						{#if title}
							<Dialog.Title
								class={classNames('ModalContentHeaderTitle')}
							>
								{title}
							</Dialog.Title>
						{/if}
						{#if description}
							<Dialog.Description
								class='syw-hidden'
							>
								{description}
							</Dialog.Description>
						{/if}
					</hgroup>
				{/if}
				{@render children?.()}
			</div>
			<Dialog.CloseTrigger
				aria-label={getText($locale, 'close')}
				class={classNames('ModalClose')}
			>
				<Icon
					type="close"
				/>
			</Dialog.CloseTrigger>
		</Dialog.Content>
	</Dialog.Positioner>
</Dialog.Root>
