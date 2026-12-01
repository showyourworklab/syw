# Show Your Work UI — React (`syw-react`)

A React component that reads an image or video's [C2PA](https://c2pa.org) Content Credentials and displays its provenance in your article or webpage, created by [Show Your Work Lab](https://showyourworklab.org).

## Install

```bash
npm install syw-react
```

Requires React 18 or 19.

## Usage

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
		/>
	)
}
```

Import `syw-react/styles.css` once, anywhere in your app.

## Documentation

- [Component props](https://github.com/showyourworklab/syw#component-props)
- [Events](https://github.com/showyourworklab/syw#event-names-onevent)
- [Customizing fonts and colors](https://github.com/showyourworklab/syw#customizing-fonts-and-colors)
- [Hosting and security](https://github.com/showyourworklab/syw#hosting-and-security), including CORS and Content Security Policy

## Framework notes

- **Next.js (App Router):** the package is marked `'use client'`, so you can render `<SywReact>` directly from a Server Component.
- **Astro:** see the [Astro example](https://github.com/showyourworklab/syw#astro).

## License

[MIT](./LICENSE)
