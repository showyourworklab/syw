<script lang="ts">
	import { untrack } from 'svelte'
    import { Tabs, useTabs } from '@ark-ui/svelte/tabs';
	import { classNames, createOpenChangeEvents, getAvailableTabs } from 'syw-common/helpers/ui'
	import { getObjectValue } from 'syw-common/helpers/utils'
	import { MANIFEST_CONTENT_TAB_KEYS } from 'syw-common/constants/ui'
	import type { Manifest as ManifestData } from 'syw-common/types/data'
	import type { ManifestContentTabKey } from 'syw-common/types/components'
	import { getUiContext } from '$lib/store/ui.js'
	import { getDataContext } from '$lib/store/data.js'
	import Collapse from '$lib/components/shared/Collapse.svelte'
	import ManifestPreview from '$lib/components/manifest/ManifestPreview.svelte'
    import ManifestContent from '$lib/components/manifest/ManifestContent.svelte';

	const { openManifests, handleEvent } = getUiContext();
	const { manifests } = getDataContext();

	const {
		manifest,
		previewRef,
	}: {
		manifest: ManifestData
		previewRef?: ((el: HTMLElement | null) => void) | null
	} = $props()

	const open = $derived(String(manifest.id) in $openManifests)

	const tabKeys = $derived(
		((manifest?.type?.key ? getObjectValue(manifest.type.key, MANIFEST_CONTENT_TAB_KEYS) : undefined) ?? []) as ManifestContentTabKey[]
	)

	const availableTabKeys = $derived(
		getAvailableTabs(tabKeys, manifest)
	)

	let tabValue = $state<string | undefined>(untrack(() =>
		availableTabKeys[0])
	)

	const tabsId = $props.id()

	// Ark's onValueChange has no DOM event, so remember the one on the tab list that caused the change
	const tabEvents = createOpenChangeEvents()
	const recordTabEvent = (event: Event) => {
		if((event.target as Element).closest?.('.Syw-ManifestContentTabsToggleList')) tabEvents.record(event)
	}

	const tabs = useTabs(() => ({
		id: tabsId,
		value: tabValue,
		onValueChange: (details: { value: string }) => {
			tabValue = details.value
			// Only report changes someone made, not the first available tab being selected for them
			const event = tabEvents.take()
			if(event) handleEvent('manifest.tab.change', event, { manifest, tabKey: details.value as ManifestContentTabKey })
		}
	}))

	$effect(() => {
		const firstTabKey = availableTabKeys[0]
		if(firstTabKey && !availableTabKeys.includes(tabValue ?? '')) {
			tabValue = firstTabKey
		}
	})

	const classes = $derived(
		classNames(
			'Manifest',
			open ? 'Manifest_open' : false,
		)
	)
</script>

<div
	class={classes}
	data-syw-manifest-index={$manifests.indexOf(manifest)}
>
	<div
		class={classNames('ManifestInner')}
		onclickcapture={recordTabEvent}
		onkeydowncapture={recordTabEvent}
	>
		<Tabs.RootProvider
			value={tabs}
		>
			<ManifestPreview
				open={open}
				manifest={manifest}
				tabKeys={tabKeys}
				previewRef={previewRef}
			/>
			<Collapse
				open={open}
			>
				<ManifestContent
					manifest={manifest}
					tabKeys={tabKeys}
				/>
			</Collapse>
		</Tabs.RootProvider>
	</div>
</div>
