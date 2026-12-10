<script lang="ts">
	import { classNames, getManifestDisplayActions } from 'syw-common/helpers/ui'
	import { isIptcDigitalSourceTypeAi } from 'syw-common/helpers/iptc'
	import type { ManifestDetailActionsProps } from 'syw-common/types/components'
	import { getI18nContext } from '$lib/store/i18n.js'
	import ManifestDetail from '$lib/components/manifest/ManifestDetail.svelte'
	import ManifestDetailActionsItem from '$lib/components/manifest/ManifestDetailActionsItem.svelte'

	const { locale, getText } = getI18nContext()

	const { manifest }: ManifestDetailActionsProps = $props()

	const actions = $derived(getManifestDisplayActions(manifest))
	const actionsIncludeAi = $derived(actions.some(action => isIptcDigitalSourceTypeAi(action.iptc)))
</script>

{#if actions.length}
	<ManifestDetail
		manifest={manifest}
		detailKey="actions"
		title={getText($locale, 'actions')}
		titleIcon="actions"
		trust={manifest.actions?.trust}
		value={getText($locale, 'actions', actionsIncludeAi ? 'ai' : 'human')}
		prompt={{
			show: getText($locale, 'actions', 'list', 'show'),
			hide: getText($locale, 'actions', 'list', 'hide')
		}}
		className={classNames('ManifestDetailActions')}
	>
		<ul
			class={classNames('ManifestDetailActionsList')}
		>
			{#each actions as action, index (index)}
				<ManifestDetailActionsItem
					manifest={manifest}
					action={action}
				/>
			{/each}
		</ul>
	</ManifestDetail>
{/if}
