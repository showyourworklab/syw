<script lang="ts">
	import { classNames, getManifestPreviewTitle } from 'syw-common/helpers/ui'
	import { getDateString } from 'syw-common/helpers/i18n'
	import type { ManifestPreviewProps } from 'syw-common/types/components'
	import { getI18nContext } from '$lib/store/i18n.js'
	import { getUiContext } from '$lib/store/ui.js'
    import Badge from '$lib/components/shared/Badge.svelte';
    // import Icon from '$lib/components/shared/Icon.svelte';
	import Toggle from '$lib/components/shared/Toggle.svelte';
    // import ManifestContentTabsToggle from '$lib/components/manifest/ManifestContentTabsToggle.svelte';

	const {
		open,
		manifest,
		// tabKeys,
		previewRef,
	}: Pick<ManifestPreviewProps, 'open' | 'manifest' | 'tabKeys'> & {
		previewRef?: ((el: HTMLElement | null) => void) | null
	} = $props()

	let toggleEl: HTMLButtonElement | null = $state(null)
	
	// const isSm = useMediaQuery('sm')

	$effect(() => {
		if(previewRef) previewRef(toggleEl)
	})

	const { locale, getText } = getI18nContext();
	const {
		openManifest, closeManifest
	} = getUiContext();

	const handleToggle = (event?: unknown) => {
		if(open) {
			closeManifest(event, manifest)
		} else {
			openManifest(event, manifest)
		}
	}

</script>

<div
	class={classNames('ManifestPreview')}
>
	<Toggle
		bind:ref={toggleEl}
		open={open}
		onToggle={handleToggle}
		className={classNames('ManifestPreviewToggle')}
	>
		<span
			class={classNames('ManifestPreviewBadge')}
		>
			<Badge
				type={manifest.type}
			/>
		</span>
		<span
			class={classNames(
				'ManifestPreviewCell',
				'ManifestPreviewCell_type'
			)}
		>
			{manifest.type?.key
				? getText($locale, 'type', manifest.type?.key)
				: getManifestPreviewTitle(manifest)}
		</span>
		<span
			class={classNames(
				'ManifestPreviewCell',
				'ManifestPreviewCell_time'
			)}
		>
			<span>{getDateString($locale, manifest?.timestamp?.value) ?? ''}</span>
		</span>
		<!-- <span
			class={classNames(
				'ManifestPreviewCell',
				'ManifestPreviewCell_thumb'
			)}
		>
			{#if manifest?.thumbnail}
				<img
					loading='lazy'
					src={manifest?.thumbnail}
					alt=''
				/>
			{:else}
				<Icon
					type="missing"
				/>
			{/if}
		</span> -->
	</Toggle>
	<!-- {#if !isSm.current}
		<ManifestContentTabsToggle
			keys={tabKeys}
			manifest={manifest}
			class={classNames('ManifestPreviewTabsToggle')}
		/>
	{/if} -->
</div>
