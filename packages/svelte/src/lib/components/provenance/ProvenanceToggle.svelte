<script lang="ts">
	import { classNames } from 'syw-common/helpers/ui'
	import { getDataContext } from '$lib/store/data.js'
	import { getI18nContext } from '$lib/store/i18n.js'
	import { getUiContext } from '$lib/store/ui.js'
	import Toggle from '$lib/components/shared/Toggle.svelte'

	const { locale, getText } = getI18nContext();
	const { mediaType } = getDataContext();
	const { variant, isProvenanceOpen, openProvenance, closeProvenance } = getUiContext();

	const handleToggle = (event?: unknown) => {
		if($isProvenanceOpen) {
			closeProvenance(event)
		} else {
			openProvenance(event)
		}
	}

</script>

<Toggle
	open={$isProvenanceOpen}
	onToggle={handleToggle}
	icon='signal'
	hasPopup={$variant !== 'expand'}
	className={classNames('ProvenanceToggle')}
>
	{getText($locale, 'provenance', 'toggle', $mediaType)}
</Toggle>
