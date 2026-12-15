<script lang="ts">
	import { classNames } from 'syw-common/helpers/ui'
    import { getUiContext } from '$lib/store/ui.js';
    import { getI18nContext } from '$lib/store/i18n.js';
    import { getDataContext } from '$lib/store/data.js';
	import Drawer from '$lib/components/shared/Drawer.svelte'
	import Provenance from '$lib/components/provenance/Provenance.svelte'

	const {
		direction
	} = $props()
	
	const {
		isProvenanceOpen,
		openProvenance,
		closeProvenance,
		elem,
	} = getUiContext()
	const {
		locale,
		getText
	} = getI18nContext()
	const { mediaType } = getDataContext()

	const handleOpenChange = (newOpen: boolean, event?: Event) => {
		if(newOpen) {
			openProvenance(event)
		} else {
			// Non-modal dialogs don't return focus on close, so return it to the toggle when it's still inside
			if(document.activeElement?.closest('[role="dialog"]')) {
				$elem?.querySelector<HTMLElement>(`.${classNames('ProvenanceToggle')}`)?.focus()
			}
			closeProvenance(event)
		}
	}

</script>

<Drawer
	open={$isProvenanceOpen}
	title={getText($locale, 'provenance', 'toggle', $mediaType)}
	description=""
	direction={direction}
	onOpenChange={handleOpenChange}
	className={classNames('ProvenanceDrawer')}
>
	<Provenance />
</Drawer>