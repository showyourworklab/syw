import { classNames } from 'syw-common/helpers/ui'
import type { ManifestDetailGeneratorProps } from 'syw-common/types/components'
import { useI18nContext } from '$src/context'
import ManifestDetail from '$src/components/manifest/ManifestDetail'

function ManifestDetailGenerator({ manifest }: ManifestDetailGeneratorProps) {
	const { getText } = useI18nContext()

	if(!manifest.generator) return null

	const typeKey = manifest.type?.key ?? 'unknown'

	return (
		<ManifestDetail
			manifest={manifest}
			detailKey='generator'
			title={getText('generator', typeKey)}
			titleIcon={typeKey}
			value={manifest.generator.value.map((entry, index) =>
				<span
					key={index}
					className={classNames('ManifestDetailGeneratorEntry')}
				>
					{entry.icon ?
						<img
							alt=''
							src={entry.icon}
							className={classNames('ManifestDetailGeneratorIcon')}
						/>
					: null}
					<span>
						{entry.name}
					</span>
				</span>
			)}
			trust={manifest.generator.trust}
			className={classNames('ManifestDetailGenerator')}
		/>
	)
}

export default ManifestDetailGenerator
