import { classNames } from 'syw-common/helpers/ui'
import type { ProvenanceDrawerProps } from 'syw-common/types/components'
import { useUiContext, useI18nContext, useDataContext } from '$src/context'
import Drawer from '$src/components/shared/Drawer'
import Provenance from '$src/components/provenance/Provenance'

const ProvenanceDrawer = ({
	direction
}: ProvenanceDrawerProps) => {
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
		<Drawer
			open={isProvenanceOpen}
			title={getText("provenance", "toggle", mediaType)}
			description=""
			direction={direction}
			onOpenChange={handleOpenChange}
			className={classNames('ProvenanceDrawer')}
		>
			<Provenance />
		</Drawer>
	)
}

export default ProvenanceDrawer