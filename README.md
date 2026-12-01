# Show Your Work UI

A component that reads an image or video's [C2PA](https://c2pa.org) Content Credentials and displays its provenance in your article or webpage, created by [Show Your Work Lab](https://showyourworklab.org).

The same component is available for two frameworks:

- [`syw-react`](./packages/react) for React 18 and 19
- [`syw-svelte`](./packages/svelte) for Svelte 5

## Getting started

### React

```bash
npm install syw-react
```

```jsx
import SywReact from 'syw-react'
import 'syw-react/styles.css'

export default function Example() {
	return (
		<SywReact
			src="https://example.com/image.jpg"
			alt="Maecenas venenatis lacus ut malesuada vehicula."
			caption="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
			byline="Maecenas Ultrices"
			locale="en_US"
		/>
	)
}
```

Import `syw-react/styles.css` once, anywhere in your app.

### Svelte

```bash
npm install syw-svelte
```

```svelte
<script>
	import SywSvelte from 'syw-svelte'
</script>

<SywSvelte
	src="https://example.com/image.jpg"
	alt="Maecenas venenatis lacus ut malesuada vehicula."
	caption="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
	byline="Maecenas Ultrices"
	locale="en_US"
/>
```

The styles are included automatically.

### Astro

Use either package with Astro's [React](https://docs.astro.build/en/guides/integrations-guide/react/) or [Svelte](https://docs.astro.build/en/guides/integrations-guide/svelte/) integration, and add a client directive to the component:

```astro
---
import SywReact from 'syw-react'
import 'syw-react/styles.css'
---

<SywReact
	client:visible
	src="https://example.com/image.jpg"
	alt="Maecenas venenatis lacus ut malesuada vehicula."
/>
```

Prefer `client:load` or `client:visible` to `client:only`, which leaves the component out of the server HTML.

## Component props

| Prop | Type | Required | Notes |
|---|---|---|---|
| `src` | `string` | Yes | URL of the image or video to read provenance from and display. |
| `alt` | `string` | No | Alternative text for the image, or the label of the video. |
| `caption` | `string` | No | Caption shown under the media. Accepts Markdown or HTML, which is sanitized. |
| `byline` | `string` | No | Attribution or byline text. |
| `mediaType` | `'image' \| 'video'` | No | Whether `src` is an image or a video. Detected from the file extension, the file's type and its C2PA data when not set. |
| `variant` | `string` | No | How the provenance panel opens: `expand` (default), `modal`, `popover`, `drawer-bottom`, `drawer-left` or `drawer-right`. |
| `locale` | `string` | No | Interface language: `en_US` (default) or `no_NO`. |
| `imageAttrs` | `object` | No | Attributes for the `<img>` element, such as `width`, `height` and `loading`. See [`imageAttrs`](#imageattrs). |
| `c2paOptions` | `object` | No | Options for reading Content Credentials. See [`c2paOptions`](#c2paoptions). |
| `mapOptions` | `object` | No | Options for the location map. See [`mapOptions`](#mapoptions). |
| `onEvent` | `(type, event, data) => void` | No | Called on interaction and data events. See [event names](#event-names-onevent). |

Any other props, such as `id`, `style`, or `className` (React) and `class` (Svelte), are passed to the component's root `<div>`.

### `imageAttrs`

Any attributes for the main `<img>` element. In React, use the React names (`srcSet`, `fetchPriority`, `className`).

| Attribute | Default | Notes |
|---|---|---|
| `width` / `height` | none | Intrinsic image size. Set both to reserve space before the image loads. |
| `loading` | `'lazy'` | Use `'eager'` for an image at the top of the page. |
| `decoding` | `'async'` | |
| `srcset` / `sizes` | none | Responsive image sources. |
| `fetchpriority` | none | `'high'` for the page's main image. |
| `class` | none | Added alongside the component's own class rather than replacing it. |

`src` and `alt` always come from their own props, so they're ignored inside `imageAttrs`.

```jsx
<SywReact
	src="https://example.com/image-1200.jpg"
	alt="Maecenas venenatis lacus ut malesuada vehicula."
	imageAttrs={{
		width: 1200,
		height: 800,
		loading: 'eager',
		srcSet: 'https://example.com/image-800.jpg 800w, https://example.com/image-1200.jpg 1200w',
		sizes: '(max-width: 800px) 100vw, 800px',
		fetchPriority: 'high',
	}}
/>
```

### `c2paOptions`

Passed to [`@contentauth/c2pa-web`](https://github.com/contentauth/c2pa-js), which reads and validates the Content Credentials.

| Option | Type | Default | Notes |
|---|---|---|---|
| `c2paOptions.wasmSrc` | `string` | jsDelivr URL for the installed c2pa-web version | URL of c2pa-web's WASM file. Set it to host the file yourself, for example when your Content Security Policy blocks `cdn.jsdelivr.net`. Must be the same c2pa-web version (`@contentauth/c2pa-web/resources/c2pa.wasm`). |
| `c2paOptions.workerSrc` | `URL` | Inline `blob:` worker | URL of c2pa-web's worker script. Set it when your Content Security Policy blocks `blob:` workers. Host the file exported as `@contentauth/c2pa-web/c2pa_worker`. |
| `c2paOptions.settings.trust` | `object` | Bundled C2PA trust lists | Trust lists used to decide whether a signer is trusted. See the trust list fields below. |
| `c2paOptions.settings.cawgTrust` | `object` | Bundled CAWG trust lists | The same fields, used for CAWG identity assertions. |
| `c2paOptions.settings.verify` | `object` | c2pa-web defaults | Validation settings such as `verifyTrust` and `ocspFetch`. See c2pa-web's `VerifySettings`. |

Trust list fields for `settings.trust` and `settings.cawgTrust`. Each accepts the text of a file, a URL to fetch it from, or an array of URLs that are fetched and joined. A field you set replaces the bundled list of that type, and the other types keep their bundled lists.

| Field | Contents |
|---|---|
| `trustAnchors` | CA certificates (PEM). Signers that chain to these are reported as trusted by a "System" anchor. |
| `userAnchors` | CA certificates (PEM). Signers that chain to these are reported as trusted by a "User" anchor. |
| `allowedList` | End-entity (signer) certificates that are trusted directly. |
| `trustConfig` | Trust store configuration (`.cfg`), such as allowed certificate uses. |

```jsx
<SywReact
	src="https://example.com/image.jpg"
	c2paOptions={{
		wasmSrc: '/static/c2pa_bg.wasm',
		settings: {
			trust: { userAnchors: 'https://example.com/my-anchors.pem' },
		},
	}}
/>
```

### `mapOptions`

When a manifest has a location, opening it shows a [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) map. MapLibre and the map tiles are only loaded when someone opens the map.

`mapOptions` accepts any [MapLibre `MapOptions`](https://maplibre.org/maplibre-gl-js/docs/API/type-aliases/MapOptions/) and is applied over these defaults:

| Option | Default | Notes |
|---|---|---|
| `style` | `'https://tiles.openfreemap.org/styles/bright'` | Map style URL or object. Set it to use your own tiles or tile provider. |
| `zoom` | `10` | Initial zoom level. |

`center` and `container` can't be overridden. The map is always centered on the manifest's location, and the component creates its own container element.

```jsx
<SywReact
	src="https://example.com/image.jpg"
	mapOptions={{
		style: 'https://tiles.openfreemap.org/styles/positron',
		zoom: 12,
	}}
/>
```

### Event names (`onEvent`)

`onEvent` is called as `onEvent(type, event, data)`. Open and close events only fire when the state actually changes.

```jsx
<SywReact
	src="https://example.com/image.jpg"
	onEvent={(type, event, data) => {
		if(type === 'c2pa.ready') console.log(data.manifests)
	}}
/>
```

| `type` | When | `event` | `data` |
|---|---|---|---|
| `provenance.open` | The provenance panel opens | DOM event | `undefined` |
| `provenance.close` | The provenance panel closes | DOM event | `undefined` |
| `explainer.open` | The "What is this?" explainer opens | DOM event | `undefined` |
| `explainer.close` | The explainer closes, including when the panel closes while it's open | DOM event | `undefined` |
| `manifest.open` | A manifest's details open | DOM event | The manifest |
| `manifest.close` | A manifest's details close | DOM event | The manifest |
| `c2pa.load` | Reading the media's C2PA data starts | `null` | The media data |
| `c2pa.ready` | Reading finished and found Content Credentials | `null` | The media data |
| `c2pa.empty` | Reading finished with no Content Credentials | `null` | The media data |
| `c2pa.error` | Loading the reader, fetching the media or reading its C2PA data failed | `null` | The media data |

- **`event`** is the browser event that caused the change: a `click` on a button, a `keydown` for Escape, or a `pointerdown` for a click outside the panel or a drawer swipe.
- **`c2pa.*` events** report the result of reading the media's C2PA data (Content Credentials), not the `<img>` loading. Use them for analytics, or to hide the component or show your own UI when there are none.
- **The media data** is an object with the component's `src`, `alt`, `caption` and `byline`, the `mediaType`, the read's `phase` (`loading`, `ready` or `error`), the `manifests` and their `types`, the c2pa-web `reader`, and the `error` if there was one.

## Customizing fonts and colors

The component's styles use CSS variables. Override them on `body`, or on a wrapper element to style only the components inside it:

```css
body {
	/* Your own font, in which case Work Sans isn't downloaded */
	--syw-font-primary: 'Your Font', sans-serif;

	/* Main colors (defaults shown) */
	--syw-color-primary: rgb(6, 0, 53);
	--syw-color-secondary: rgb(236, 242, 248);
	--syw-color-tertiary: rgb(139, 142, 145);
	--syw-color-quaternary: rgb(222, 227, 236);
	--syw-color-quinary: rgb(5, 51, 255);
}
```

Avoid setting them on `:root`. The defaults are set there, so whether yours apply would depend on which stylesheet loads last.

## Hosting and security

- **Cross-origin media:** the component fetches the file at `src` to read its Content Credentials. If it's on another domain, that server must allow your site with [CORS](https://developer.mozilla.org/docs/Web/HTTP/Guides/CORS) headers. Otherwise the media can still display, but its provenance can't be read.
- **Preserving Content Credentials:** they're stored with the media, and image CDNs and optimizers often remove them. Serve a `src` file that keeps them.
- **Content Security Policy:** by default the reader loads WASM from `cdn.jsdelivr.net` and runs in a `blob:` worker. Allow both (`connect-src` and `worker-src`), or host the files yourself with [`c2paOptions`](#c2paoptions). The map, when opened, loads tiles from `tiles.openfreemap.org` unless you set your own [`mapOptions.style`](#mapoptions).

## Packages

| Package | Purpose |
|---|---|
| [`syw-react`](./packages/react) | React component |
| [`syw-svelte`](./packages/svelte) | Svelte component |
| [`syw-common`](./packages/common) | Internal code shared by both. Installed automatically, and not a supported API to import directly. |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for local development and the release process.

## License

[MIT](./LICENSE)
