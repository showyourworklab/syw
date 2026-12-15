import type { DetailTrust, Manifest, ManifestAction, ManifestFieldKey, ManifestLocationValue, ManifestType } from './data.js'
import type { IconType } from './ui.js'

// Views of a manifest's content, toggled by tabs
export type ManifestContentTabKey = 'info' | 'image'

// Toggleable manifest details, reported in manifest.detail.open and manifest.detail.close events
export type ManifestDetailKey = ManifestFieldKey | 'identity'

export interface ComponentProps {
	className?: string | null
	children?: any
}

export interface BadgeProps extends ComponentProps {
	type?: ManifestType | null
}

export interface ManifestDetailProps extends ComponentProps {
	// Controls whether it's open, otherwise the detail keeps its own state
	open?: boolean
	// Makes the detail toggleable, with its value up front and its trust and children shown when open
	title?: string | null
	titleIcon?: IconType | null
	// A string or rendered content, like the generator's entries
	value?: any
	// How far the value can be trusted, stated below the children when open
	trust?: DetailTrust | null
	// Tells people what toggling does, shown below the value
	prompt?: { show?: string | null, hide?: string | null } | null
	// Called on toggle, alongside open to control it from outside, makes a titled detail toggleable
	onToggle?: (event?: unknown) => void
	// The manifest and which of its details this is, reported in manifest.detail.open and manifest.detail.close events
	manifest?: Manifest
	detailKey?: ManifestDetailKey
}

export interface CollapseProps extends ComponentProps {
	open?: boolean
}

export interface PopoverProps extends ComponentProps {
	open?: boolean
	positioning?: any
	title?: string | null
	description?: string | null
	onOpenChange: (open: boolean, event?: Event) => void
}

export type DrawerDirection = 'bottom' | 'left' | 'right'

export interface DrawerProps extends ComponentProps {
	open?: boolean
	title?: string | null
	description?: string | null
	direction?: DrawerDirection
	onOpenChange: (open: boolean, event?: Event) => void
}

export interface ProvenanceDrawerProps {
	direction?: DrawerDirection
}

export interface ProvenanceExplainerToggleProps extends ComponentProps {}

export interface IconProps extends ComponentProps {
	type: IconType | null | undefined
	// Accessible name, for icons that carry meaning on their own
	label?: string | null
	size?: number
	strokeWidth?: number
}

export interface ChipProps extends ComponentProps {
	// Makes the chip a link, opened in a new tab
	href?: string | null
	// Small all caps text above the label
	overline?: string | null
	// Icon before the label
	icon?: IconType | null
}

export interface ToggleProps extends ComponentProps {
	// Whether what it toggles is open, flips the caret and sets aria-expanded
	open: boolean
	onToggle?: (event?: unknown) => void
	// Icon before the label
	icon?: IconType | null
	// Shows an up or down caret after the label, on by default
	caret?: boolean
	// Id of the element it toggles, for aria-controls
	controls?: string | null
	// Opens a dialog rather than content in place, for aria-haspopup
	hasPopup?: boolean
	// Accessible name, for when the label alone doesn't describe it
	label?: string | null
	disabled?: boolean
}

export interface MapProps extends ComponentProps {
	location: ManifestLocationValue
}

export interface ManifestContentProps extends ComponentProps {
	tabKeys: readonly ManifestContentTabKey[]
	manifest: Manifest
}

export interface ManifestContentTabsProps extends ComponentProps {
	manifest: Manifest
	keys: readonly ManifestContentTabKey[]
}

export interface ManifestContentTabsToggleProps extends ComponentProps {
	manifest: Manifest
	keys: readonly ManifestContentTabKey[]
}

export interface ManifestEmptyProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestInfoProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestImageProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestDetailLocationProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestPreviewProps extends ComponentProps {
	open: boolean
	manifest: Manifest
	tabKeys: readonly ManifestContentTabKey[]
	onToggle: (event?: unknown) => void
}

export interface ManifestSectionProps extends ComponentProps {
	title?: string | null
	titleIcon?: IconType | null
	definition?: string | null
}

export interface ManifestDetailActionsProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestDetailHeaderProps extends Pick<ManifestDetailProps, 'open' | 'title' | 'titleIcon' | 'value' | 'prompt' | 'onToggle'>, ComponentProps {}

export interface ManifestDetailNoteProps extends ComponentProps {
	icon: IconType
}

export interface ManifestDetailActionsItemProps extends ComponentProps {
	manifest: Manifest
	action: ManifestAction
}

export interface ManifestDetailGeneratorProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestSectionIdentityProps extends ComponentProps {
	manifest: Manifest
}

export interface ManifestSectionPrimaryProps extends ComponentProps {
	keys: readonly ManifestFieldKey[]
	manifest: Manifest
}

export interface ManifestDetailPrimaryProps extends ComponentProps {
	type: ManifestFieldKey
	manifest: Manifest
}

export interface MarkdownProps extends ComponentProps {
	content: string | null | undefined
	tag?: string
}

export interface ModalProps extends ComponentProps {
	open?: boolean
	title?: string | null
	description?: string | null
	onOpenChange: (open: boolean, event?: Event) => void
}

export interface ManifestSectionTrustProps extends ComponentProps {
	manifest: Manifest
}

export interface LoaderProps extends ComponentProps {
	loading?: boolean
}