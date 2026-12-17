// The HUDs of this repository: one folder each, in huds/.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))

/** Names of the folders of huds/. */
export const hudNames = () =>
	readdirSync(join(root, 'huds'), { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.sort()

/** Every file of a folder, as paths with « / », sorted. */
export const filesOf = (folder) =>
	readdirSync(folder, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name).slice(folder.length).replaceAll('\\', '/').replace(/^\//, ''))
		.sort()

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
