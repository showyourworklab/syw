// Replaces the bundled trust lists with the latest from their remote sources.
// Every source with a `url` or `sourceUrl` and a `trustlists/<key>/index.ts` file is updated,
// using the same sources and fetch logic as the client.
// The source file is saved as published, and its cleaned contents are bundled in `index.ts`.
import { readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { basename, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defaultServerConditions, runnerImport } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// Resolve syw-common's #imports to its TypeScript source, so it doesn't need to be built first
const options = { root, configFile: false, logLevel: 'silent', environments: { inline: { resolve: { conditions: ['syw-common-source', ...defaultServerConditions] } } } }
const { module: { TRUST_LIST_SOURCES } } = await runnerImport(resolve(root, 'constants/trust.ts'), options)
const { module: { fetchRawTrustList, cleanTrustList } } = await runnerImport(resolve(root, 'helpers/trust.ts'), options)

for(const [key, source] of Object.entries(TRUST_LIST_SOURCES)) {
	const { type } = source
	const url = source.url ?? source.sourceUrl
	const indexPath = resolve(root, 'trustlists', key, 'index.ts')
	if(!url || !existsSync(indexPath)) continue
	try {
		const raw = await fetchRawTrustList(url)
		const contents = cleanTrustList(raw, type)
		if(!contents) throw new Error('no certificates or OIDs found')
		// Keep the existing export name
		const [, name] = (await readFile(indexPath, 'utf8')).match(/export const (\w+)/) ?? []
		if(!name) throw new Error(`no export found in ${indexPath}`)
		// Name the source file after the URL, adding an extension when it has none
		const file = basename(new URL(url).pathname)
		const extension = extname(file) ? '' : type === 'trustConfig' ? '.cfg' : '.pem'
		await writeFile(resolve(root, 'trustlists', key, `${file}${extension}`), raw)
		await writeFile(indexPath, `export const ${name}: string = \`${contents}\n\`;\n\nexport default ${name};\n`)
		const count = contents.match(/BEGIN CERTIFICATE/g)?.length ?? contents.split('\n').filter(line => !line.startsWith('//')).length
		console.log(`Updated ${key}: ${count} entries from ${url}`)
	} catch(error) {
		// Keep the existing bundled copy so builds still work offline
		console.warn(`Kept bundled ${key}: ${error.message}`)
	}
}
