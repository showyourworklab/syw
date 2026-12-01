# Show Your Work UI — Svelte (`syw-svelte`)

A Svelte component that reads an image or video's [C2PA](https://c2pa.org) Content Credentials and displays its provenance in your article or webpage, created by [Show Your Work Lab](https://showyourworklab.org).

## Install

```bash
npm install syw-svelte
```

Requires Svelte 5.

## Usage

```svelte
<script>
	import SywSvelte from 'syw-svelte'
</script>

<SywSvelte
	src="https://example.com/image.jpg"
	alt="Maecenas venenatis lacus ut malesuada vehicula."
	caption="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
	byline="Maecenas Ultrices"
/>
```

The styles are included automatically.

## Documentation

- [Component props](https://github.com/showyourworklab/syw#component-props)
- [Events](https://github.com/showyourworklab/syw#event-names-onevent)
- [Customizing fonts and colors](https://github.com/showyourworklab/syw#customizing-fonts-and-colors)
- [Hosting and security](https://github.com/showyourworklab/syw#hosting-and-security), including CORS and Content Security Policy

## Framework notes

- **SvelteKit:** works with server rendering, with no extra config.
- **Astro:** see the [Astro example](https://github.com/showyourworklab/syw#astro).

## License

[MIT](./LICENSE)
