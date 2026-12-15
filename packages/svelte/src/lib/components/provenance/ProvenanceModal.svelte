<script lang="ts">
	import { classNames } from 'syw-common/helpers/ui'
	import { getDataContext } from '$lib/store/data.js'
	import { getI18nContext } from '$lib/store/i18n.js'
	import { getUiContext } from '$lib/store/ui.js'
	import Modal from '$lib/components/shared/Modal.svelte'
	import Provenance from '$lib/components/provenance/Provenance.svelte'

	const {
		isProvenanceOpen,
		openProvenance,
		closeProvenance,
		elem,
	} = getUiContext()
	const { locale, getText } = getI18nContext()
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

<Modal
	open={$isProvenanceOpen}
	title={getText($locale, 'provenance', 'toggle', $mediaType)}
	onOpenChange={handleOpenChange}
	className='ProvenanceModal'
>
	<Provenance />
</Modal>
