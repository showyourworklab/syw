import { classNames } from 'syw-common/helpers/ui'
import { useDataContext } from '$src/context/data'

// Shown on the server, while the player loads and if it fails
const VideoNative = () => {
	const { src, alt } = useDataContext()
	return (
		<div
			className={classNames('Video')}
		>
			<video
				src={src ?? undefined}
				aria-label={alt ?? undefined}
				controls
				playsInline
				preload="metadata"
				className={classNames('VideoNative')}
			/>
		</div>
	)
}

export default VideoNative
