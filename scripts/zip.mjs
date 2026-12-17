// Makes dist/<name>.zip for each HUD, ready to import. Same sources, same bytes.
// Usage: npm run zip
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { zipSync } from 'fflate'
import { filesOf, hudNames, root } from './huds.mjs'

mkdirSync(join(root, 'dist'), { recursive: true })
for (const name of hudNames()) {
	const folder = join(root, 'huds', name)
	const entries = Object.fromEntries(filesOf(folder).map((file) => [`${name}/${file}`, new Uint8Array(readFileSync(join(folder, file)))]))
	const zip = zipSync(entries, { level: 9, mtime: new Date(2000, 0, 1) })
	writeFileSync(join(root, 'dist', `${name}.zip`), zip)
	console.log(`dist/${name}.zip  ${Object.keys(entries).length} files, ${zip.length} bytes`)
}
