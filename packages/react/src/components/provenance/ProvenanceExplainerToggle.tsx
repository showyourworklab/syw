import { classNames } from 'syw-common/helpers/ui'
import type { ProvenanceExplainerToggleProps } from 'syw-common/types/components'
import { useUiContext, useI18nContext } from '$src/context'
import Toggle from '$src/components/shared/Toggle'

const ProvenanceExplainerToggle = ({
	className
}: ProvenanceExplainerToggleProps) => {
	const {
		variant,
		isExplainerOpen,
		openExplainer,
		closeExplainer,
		openProvenance
	} = useUiContext()
	const { getText } = useI18nContext()

	const onToggle = (event?: unknown) => {
		// Toggle explainer based on current state
		if(isExplainerOpen) {
			closeExplainer(event)
		} else {
			openExplainer(event)
		}
		// If modal, also open provenance modal to view explainer
		if(variant === "modal") {
			openProvenance(event)
		}
	}

	return (
		<Toggle
			open={isExplainerOpen}
			onToggle={onToggle}
			className={classNames(
				'ProvenanceExplainerToggle',
				className
			)}
		>
			{getText('explainer', 'toggle')}
		</Toggle>
	)
}

export default ProvenanceExplainerToggle