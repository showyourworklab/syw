import { useState } from 'react'
import type { MouseEvent } from 'react'
import { classNames } from 'syw-common/helpers/ui'
import { isIptcDigitalSourceTypeAi } from 'syw-common/helpers/iptc'
import type { ManifestDetailActionsItemProps } from 'syw-common/types/components'
import { useI18nContext, useUiContext } from '$src/context'
import Collapse from '$src/components/shared/Collapse'
import Icon from '$src/components/shared/Icon'

function ManifestDetailActionsItem({ manifest, action }: ManifestDetailActionsItemProps) {
	const { getText } = useI18nContext()
	const { handleEvent } = useUiContext()
	const [open, setOpen] = useState(false)

	const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
		setOpen(!open)
		handleEvent(open
			? 'manifest.action.close'
			: 'manifest.action.open',
			event,
			{ manifest, action }
		)
	}

	return (
		<li
			className={classNames(
				'ManifestDetailActionsItem',
				open ? 'ManifestDetailActionsItem_open' : null,
			)}
		>
			<button
				type="button"
				aria-expanded={open}
				className={classNames('ManifestDetailActionsItemToggle')}
				onClick={handleToggle}
			>
				<span>
					{getText('action', action.key)}
				</span>
				<Icon
					type={open ? 'up' : 'down'}
					className={classNames('ManifestDetailActionsItemToggleIcon')}
				/>
			</button>
			{isIptcDigitalSourceTypeAi(action.iptc) ?
				<span
					className={classNames('ManifestDetailActionsItemAi')}
				>
					{getText('action', 'ai')}
				</span>
			: null}
			<Collapse
				open={open}
			>
				<p
					className={classNames('ManifestDetailActionsItemDefinition')}
				>
					{getText('action', action.key, 'definition')}
				</p>
			</Collapse>
		</li>
	)
}

export default ManifestDetailActionsItem
