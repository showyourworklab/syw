import type { RefObject } from 'react'
import { classNames, getManifestPreviewTitle } from 'syw-common/helpers/ui'
import { getDateString } from 'syw-common/helpers/i18n'
import type { ManifestPreviewProps } from 'syw-common/types/components'
import { useI18nContext } from '$src/context/i18n'
// import useMediaQuery from '$src/hooks/useMediaQuery'
import Badge from '$src/components/shared/Badge'
// import Icon from '$src/components/shared/Icon'
import Toggle from '$src/components/shared/Toggle'
// import ManifestContentTabsToggle from '$src/components/manifest/ManifestContentTabsToggle'

interface ReactManifestPreviewProps extends ManifestPreviewProps {
	previewRef: RefObject<HTMLButtonElement> | null
}

function ManifestPreview({
	open,
	manifest,
	// tabKeys,
	onToggle,
	previewRef
}: ReactManifestPreviewProps) {
	const { locale, getText } = useI18nContext()
	// const thumbnailUrl = manifest?.thumbnail
	// const isSm = useMediaQuery('sm')

	return (
		<div
			className={classNames('ManifestPreview')}
		>
			<Toggle
				ref={previewRef}
				open={open}
				onToggle={onToggle}
				className={classNames('ManifestPreviewToggle')}
			>
				<span
					className={classNames('ManifestPreviewBadge')}
				>
					<Badge
						type={manifest.type}
					/>
				</span>
				<span
					className={classNames(
						'ManifestPreviewCell',
						'ManifestPreviewCell_type'
					)}
				>
					{manifest.type?.key
						? getText("type", manifest.type?.key)
						: getManifestPreviewTitle(manifest)
					}
				</span>
				<span
					className={classNames(
						'ManifestPreviewCell',
						'ManifestPreviewCell_time'
					)}
				>
					<span>{getDateString(locale, manifest?.timestamp?.value)}</span>
				</span>
				{/* <span
					className={classNames(
						'ManifestPreviewCell',
						'ManifestPreviewCell_thumb',
					)}
				>
					{thumbnailUrl ?
						<img
							loading='lazy'
							src={thumbnailUrl}
							alt=''
						/>
					: <Icon type="missing" />}
				</span> */}
			</Toggle>
			{/* {!isSm ?
				<ManifestContentTabsToggle
					keys={tabKeys}
					manifest={manifest}
					className={classNames('ManifestPreviewTabsToggle')}
				/>
			: null} */}
		</div>
	)
}

export default ManifestPreview