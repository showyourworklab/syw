import { forwardRef } from 'react'
import { classNames } from 'syw-common/helpers/ui'
import type { ToggleProps } from 'syw-common/types/components'
import Icon from '$src/components/shared/Icon'

const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({
	open,
	onToggle,
	icon,
	caret = true,
	controls,
	hasPopup = false,
	label,
	disabled,
	className,
	children
}, ref) {
	return (
		<button
			ref={ref}
			type='button'
			aria-expanded={open}
			aria-controls={controls ?? undefined}
			aria-haspopup={hasPopup ? 'dialog' : undefined}
			aria-label={label ?? undefined}
			disabled={disabled}
			className={classNames(
				'Toggle',
				open ? 'Toggle_open' : null,
				className,
			)}
			onClick={onToggle}
		>
			{icon ?
				<Icon
					type={icon}
					className={classNames('ToggleIcon')}
				/>
			: null}
			<span
				className={classNames('ToggleLabel')}
			>
				{children}
			</span>
			{caret ?
				<span
					className={classNames('ToggleCaret')}
				>
					<Icon
						type={open ? 'up' : 'down'}
						className={classNames('ToggleCaretIcon')}
					/>
				</span>
			: null}
		</button>
	)
})

export default Toggle
