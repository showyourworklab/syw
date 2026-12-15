import { classNames } from 'syw-common/helpers/ui'
import { useUiContext, useI18nContext, useDataContext } from '$src/context'
import Toggle from '$src/components/shared/Toggle'

const ProvenanceToggle = () => {
	const { getText } = useI18nContext()
	const { mediaType } = useDataContext()
	const { variant, isProvenanceOpen, openProvenance, closeProvenance } = useUiContext()

	const onToggle = (event?: unknown) => isProvenanceOpen
		? closeProvenance(event)
		: openProvenance(event)

	return (
		<Toggle
			open={isProvenanceOpen}
			onToggle={onToggle}
			icon='signal'
			hasPopup={variant !== 'expand'}
			className={classNames('ProvenanceToggle')}
		>
			{getText('provenance', 'toggle', mediaType)}
		</Toggle>
	)
}

export default ProvenanceToggle
