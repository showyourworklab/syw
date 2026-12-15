import { classNames } from 'syw-common/helpers/ui'
import type { ManifestDetailHeaderProps } from 'syw-common/types/components'
import Icon from '$src/components/shared/Icon'
import Toggle from '$src/components/shared/Toggle'

function ManifestDetailHeader({
	open,
	title,
	titleIcon,
	value,
	prompt,
	onToggle,
	className,
}: ManifestDetailHeaderProps) {
	const content = (
		<>
			<span
				className={classNames('ManifestDetailTitle')}
			>
				{titleIcon ?
					<Icon
						type={titleIcon}
						className={classNames('ManifestDetailTitleIcon')}
					/>
				: null}
				<span
					className={classNames('ManifestDetailTitleText')}
				>
					{title}
				</span>
			</span>
			<span
				className={classNames('ManifestDetailValue')}
			>
				<span
					className={classNames('ManifestDetailValueText')}
				>
					{value}
				</span>
			</span>
			{prompt ?
				<span
					className={classNames('ManifestDetailPrompt')}
				>
					{open ? prompt.hide : prompt.show}
				</span>
			: null}
		</>
	)

	return onToggle ? (
		<Toggle
			open={!!open}
			onToggle={onToggle}
			className={classNames(
				'ManifestDetailHeader',
				'ManifestDetailToggle',
				className,
			)}
		>
			{content}
		</Toggle>
	) : (
		<div
			className={classNames(
				'ManifestDetailHeader',
				className,
			)}
		>
			{content}
		</div>
	)
}

export default ManifestDetailHeader
