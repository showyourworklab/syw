import { lazy, Suspense, useEffect, useState } from 'react'
import { classNames } from 'syw-common/helpers/ui'
import { useDataContext } from '$src/context/data'
import Image from '$src/components/shared/Image'
import ErrorBoundary from '$src/components/shared/ErrorBoundary'
import VideoNative from '$src/components/shared/VideoNative'

// Loaded separately, so a Video.js that fails to load can't take the rest of the component down with it
const Video = lazy(() => import('$src/components/shared/Video'))

const FigureMedia = () => {
	const {
		mediaType,
		src,
	} = useDataContext()
	// Error boundaries don't work on the server, so the player is only rendered in the browser
	const [mounted, setMounted] = useState(false)
	useEffect(() => setMounted(true), [])

	return (
		<div
			className={classNames('FigureMedia')}
		>
			{/* Anything that isn't a video is shown as an image */}
			{mediaType === "video"
				? mounted
					? (
						<ErrorBoundary
							fallback={<VideoNative />}
							resetKey={src}
						>
							<Suspense fallback={<VideoNative />}>
								<Video />
							</Suspense>
						</ErrorBoundary>
					)
					: <VideoNative />
				: <Image />
			}
		</div>
	)
}

export default FigureMedia