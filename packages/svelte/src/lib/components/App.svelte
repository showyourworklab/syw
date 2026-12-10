<script lang="ts">
	import { onDestroy, untrack } from 'svelte'
	import 'syw-common/css/fonts.css'
	import 'syw-common/css/styles.css'
	import { classNames, getImageAttrs, observeLinkClicks, observeNearViewport } from 'syw-common/helpers/ui'
	import { resolveMediaType, getC2paEventType } from 'syw-common/helpers/data'
	import { VARIANT_DEFAULT } from 'syw-common/constants/ui'
	import { LOCALE_DEFAULT } from 'syw-common/constants/i18n'
	import { SYW_DATA_DEFAULT, PHASE_KEYS } from 'syw-common/constants/data'
	import type { SywData } from 'syw-common/types/data'
	import createC2paStore, { setC2paContext } from '$lib/store/c2pa.js'
	import createDataStore, { setDataContext } from '$lib/store/data.js'
	import createI18nStore, { setI18nContext } from '$lib/store/i18n.js'
	import createUiStore, { setUiContext } from '$lib/store/ui.js'
	import type { SvelteProps } from '$lib/types.js'
	import Figure from '$lib/components/figure/Figure.svelte'
	import ProvenanceExpand from '$lib/components/provenance/ProvenanceExpand.svelte'
	import ProvenanceModal from '$lib/components/provenance/ProvenanceModal.svelte'
	import ProvenancePopover from '$lib/components/provenance/ProvenancePopover.svelte'
	import ProvenanceDrawer from '$lib/components/provenance/ProvenanceDrawer.svelte'

	const {
		variant = VARIANT_DEFAULT,
		src = '',
		alt: altProp,
		caption = '',
		byline = '',
		mediaType: mediaTypeProp,
		locale = LOCALE_DEFAULT,
		c2paOptions = {},
		mapOptions = null,
		onEvent = undefined,
		imageAttrs,
		__manifestOverrides,
		class: className,
		...props
	}: SvelteProps = $props()

	const mediaType = $derived(mediaTypeProp)
	// Without alt text the attribute is left out, since an empty alt would mark the image as decorative
	const alt = $derived(altProp ?? null)
	const resolvedImageAttrs = $derived(getImageAttrs(imageAttrs))

	let shouldRead = $state(false)
	let elemRef: HTMLElement | null = $state(null)
	let prevSrc: string | null = $state(null)

	const c2paStore = createC2paStore()
	// Seed with initial props so SSR renders real data; the $effect below keeps it in sync
	const dataStore = createDataStore(untrack(() => ({ src, alt, caption, byline, mediaType })))
	const i18nStore = createI18nStore()
	const uiStore = createUiStore(untrack(() => resolvedImageAttrs), dataStore.getData)

	setC2paContext(c2paStore)
	setDataContext(dataStore)
	setI18nContext(i18nStore)
	setUiContext(uiStore)

	const { c2pa } = c2paStore
	const { lang } = i18nStore
	const { phase, manifests } = dataStore
	const {
		isProvenanceOpen,
	} = uiStore

	const isEmpty = $derived(getC2paEventType({ phase: $phase, manifests: $manifests }) === 'c2pa.empty')

	const classes = $derived(
		[
			classNames(
				'App',
				`App_${$phase}`,
				`App_${variant}`,
				isEmpty ? 'App_empty' : false,
				$isProvenanceOpen ? 'App_active' : false
			),
			className
		]
	)

	// Separate from other props so their changes don't replace a media type confirmed by the C2PA read
	$effect(() => {
		dataStore.setSrc(src)
		dataStore.setMediaType(resolveMediaType(src, mediaType))
	})

	$effect(() => {
		dataStore.setAlt(alt)
		dataStore.setCaption(caption)
		dataStore.setByline(byline)
	})

	$effect(() => {
		uiStore.setElem(elemRef)
		uiStore.setEventHandler(onEvent ?? null)
		uiStore.setVariant(variant)
		uiStore.setMapOptions(mapOptions)
		uiStore.setImageAttrs(resolvedImageAttrs)
	})

	$effect(() => {
		if(elemRef) return observeNearViewport(elemRef, () => shouldRead = true)
	})

	$effect(() => {
		if($isProvenanceOpen) shouldRead = true
	})

	// On the root element, since links in rendered markdown can't take a click handler
	$effect(() => {
		if(elemRef) return observeLinkClicks(elemRef, (event, { href, linkKey, manifestIndex }) => {
			const manifest = manifestIndex === undefined ? undefined : dataStore.getData().manifests[manifestIndex]
			uiStore.handleEvent('link.click', event, { href, linkKey, manifest })
		})
	})

	$effect(() => {
		i18nStore.setLocale(locale)
	})

	$effect(() => {
		if (!shouldRead) return
		if(src === prevSrc) return
		prevSrc = src

		;(async () => {
			if(src) {
				// Clear the previous media's data so it isn't shown while the new media loads
				setSywData({
					...SYW_DATA_DEFAULT,
					phase: PHASE_KEYS.LOADING,
					mediaType: resolveMediaType(src, mediaType)
				})
			}
			let c2paInstance = $c2pa
			if (!c2paInstance) c2paInstance = await c2paStore.init(c2paOptions)
			const newData = await c2paStore.read({ src, mediaType, manifestOverrides: __manifestOverrides })
			if(newData) setSywData(newData)
		})()
	})

	// Sets the data and fires its c2pa.* event
	const setSywData = (data: SywData) => {
		dataStore.setSywData(data)
		const type = getC2paEventType(data)
		if(type) uiStore.handleEvent(type, null)
	}

	onDestroy(() => {
		c2paStore.dispose()
	})
</script>

<div
	{...props}
	lang={$lang}
	class={classes}
	bind:this={elemRef}
>
	<Figure />

	{#if variant === 'expand'}
		<ProvenanceExpand />
	{:else if variant === 'modal'}
		<ProvenanceModal />
	{:else if variant === 'popover'}
		<ProvenancePopover />
	{:else if variant === 'drawer-left'}
		<ProvenanceDrawer direction='left' />
	{:else if variant === 'drawer-right'}
		<ProvenanceDrawer direction='right' />
	{:else if variant === 'drawer-bottom'}
		<ProvenanceDrawer direction='bottom' />
	{/if}
</div>
