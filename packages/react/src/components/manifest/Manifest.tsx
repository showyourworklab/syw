import { useCallback, useEffect, useMemo } from 'react'
import type { RefObject, SyntheticEvent } from 'react'
import { Tabs, useTabs } from '@ark-ui/react/tabs'
import { classNames, createOpenChangeEvents, getAvailableTabs } from 'syw-common/helpers/ui'
import { MANIFEST_CONTENT_TAB_KEYS } from 'syw-common/constants/ui'
import type { Manifest as ManifestData } from 'syw-common/types/data'
import type { ManifestContentTabKey } from 'syw-common/types/components'
import { useUiContext } from '$src/context/ui'
import { useDataContext } from '$src/context/data'
import Collapse from '$src/components/shared/Collapse'
import ManifestPreview from '$src/components/manifest/ManifestPreview'
import ManifestContent from '$src/components/manifest/ManifestContent'

interface ManifestProps {
	manifest: ManifestData
	previewRef: RefObject<HTMLButtonElement> | null
}

function Manifest({
	manifest,
	previewRef
}: ManifestProps) {
	const { isProvenanceOpen, openManifests, openManifest, closeManifest, handleEvent } = useUiContext()
	const { manifests } = useDataContext()
	const open = String(manifest.id) in openManifests

	const tabKeys = useMemo(() =>
		(manifest?.type?.key
			? MANIFEST_CONTENT_TAB_KEYS[manifest.type.key]
			: undefined
		) ?? []
	, [manifest])

	const availableTabKeys = useMemo(() =>
		getAvailableTabs(tabKeys, manifest)
	, [tabKeys, manifest])

	// Ark's onValueChange has no DOM event, so remember the one on the tab list that caused the change
	const tabEvents = useMemo(createOpenChangeEvents, [])
	const recordTabEvent = (event: SyntheticEvent) => {
		if((event.target as Element).closest?.('.Syw-ManifestContentTabsToggleList')) tabEvents.record(event)
	}

	const tabs = useTabs({
		defaultValue: availableTabKeys?.[0],
		// Only report changes someone made, not the first available tab being selected for them
		onValueChange: ({ value }) => {
			const event = tabEvents.take()
			if(event) handleEvent('manifest.tab.change', event, { manifest, tabKey: value as ManifestContentTabKey })
		}
	})

	const className = useMemo(() =>
		classNames(
			'Manifest',
			open ? 'Manifest_open' : null
		)
	, [open])

	// Handle click of manifest preview / header
	const handleToggle = useCallback((event?: unknown) => {
		if(open) {
			closeManifest(event, manifest)
		} else {
			openManifest(event, manifest)
		}
	}, [open, manifest, openManifest, closeManifest])

	// Select the first available tab when the selected one isn't available, like after the source changes
	useEffect(() => {
		const firstTabKey = availableTabKeys[0]
		if(firstTabKey && !availableTabKeys.includes(tabs.value ?? '')) {
			tabEvents.take()
			tabs.setValue(firstTabKey)
		}
	}, [availableTabKeys])

	return (
		<div
			className={className}
			data-syw-manifest-index={manifests.indexOf(manifest)}
		>
			<div
				className={
					classNames('ManifestInner')
				}
				onClickCapture={recordTabEvent}
				onKeyDownCapture={recordTabEvent}
			>
				<Tabs.RootProvider
					value={tabs}
				>
					<ManifestPreview
						open={open}
						manifest={manifest}
						tabKeys={tabKeys}
						onToggle={handleToggle}
						previewRef={previewRef}
					/>
					<Collapse
						open={open && isProvenanceOpen}
					>
						<ManifestContent
							manifest={manifest}
							tabKeys={tabKeys}
						/>
					</Collapse>
				</Tabs.RootProvider>
			</div>
		</div>
	)
}

export default Manifest