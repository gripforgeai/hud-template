// The HUDs of the repository pass the check; the usual mistakes are caught, with the file and the line.
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkHud } from '../scripts/check.mjs'
import { hudNames, root } from '../scripts/huds.mjs'

for (const name of hudNames()) test(`${name}: no error, no warning`, () => assert.deepEqual(checkHud(join(root, 'huds', name)), { errors: [], warnings: [] }))

/** Checks a copy of the empty HUD after a change. */
function broken(change) {
	const folder = mkdtempSync(join(tmpdir(), 'hud-'))
	try {
		cpSync(join(root, 'huds/empty'), folder, { recursive: true })
		change(folder)
		return checkHud(folder)
	} finally {
		rmSync(folder, { recursive: true, force: true })
	}
}
const source = (line) => (folder) => writeFileSync(join(folder, 'index.tsx'), `export function MyHud() { return null }\n${line}\n`)

for (const [title, change, expected] of [
	['no passport', (folder) => rmSync(join(folder, 'passport.json')), /passport\.json is missing/],
	['no component', (folder) => rmSync(join(folder, 'index.tsx')), /index\.tsx is missing/],
	['component not exported', (folder) => writeFileSync(join(folder, 'index.tsx'), 'export function Other() { return null }'), /"MyHud" is not exported/],
	['package not allowed', source("import _ from 'lodash'"), /index\.tsx:2: the package "lodash"/],
	['unknown styleguide component', source("import { GFNothing } from '@gripforgeai/styleguide'"), /index\.tsx:2: the styleguide has no "GFNothing"/],
	['network', source("fetch('/x')"), /index\.tsx:2: .*network/],
	['storage', source('localStorage.clear()'), /keeps no data/],
	['remote image', source("export const logo = <img src='https://example.com/a.png' />"), /no remote address/]
])
	test(title, () => assert.match(broken(change).errors.join('\n'), expected))

test('a fixed size is only advised against', () => {
	const { errors, warnings } = broken((folder) => writeFileSync(join(folder, 'style.css'), '.a { width: 20px }'))
	assert.deepEqual(errors, [])
	assert.match(warnings.join('\n'), /style\.css:1/)
})
