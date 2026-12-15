import { classNames } from 'syw-common/helpers/ui'
import { useUiContext, useI18nContext, useDataContext } from '$src/context'
import Modal from '$src/components/shared/Modal'
import Provenance from '$src/components/provenance/Provenance'

const ProvenanceModal = () => {
	const {
		isProvenanceOpen,
		openProvenance,
		closeProvenance,
		elem,
	} = useUiContext()
	const { getText } = useI18nContext()
	const { mediaType } = useDataContext()

	const handleOpenChange = (newOpen: boolean, event?: Event) => {
		if(newOpen) {
			openProvenance(event)
		} else {
			// Non-modal dialogs don't return focus on close, so return it to the toggle when it's still inside
			if(document.activeElement?.closest('[role="dialog"]')) {
				elem?.querySelector<HTMLElement>(`.${classNames('ProvenanceToggle')}`)?.focus()
			}
			closeProvenance(event)
		}
	}

	return (
		<Modal
			open={isProvenanceOpen}
			title={getText("provenance", "toggle", mediaType) ?? undefined}
			onOpenChange={handleOpenChange}
			className={classNames('ProvenanceModal')}
		>
			<Provenance />
		</Modal>
	)
}

export default ProvenanceModal