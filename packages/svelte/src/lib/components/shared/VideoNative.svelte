<script lang="ts">
	import { classNames } from 'syw-common/helpers/ui'
	import { getDataContext } from '$lib/store/data.js'

	const { src, alt } = getDataContext()
</script>

<!-- Shown on the server, while the player loads and if it fails -->
<div
	class={classNames('Video')}
>
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		src={$src}
		aria-label={$alt}
		controls
		playsinline
		preload="metadata"
		class={classNames('VideoNative')}
	></video>
</div>
