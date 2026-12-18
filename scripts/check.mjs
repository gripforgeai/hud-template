// Checks a HUD the way GripForge does at import, so that its errors are seen here first.
// Usage: npm run check            every HUD of huds/
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { filesOf, hudNames, readJson, root } from './huds.mjs'

/** Packages GripForge provides. Any other one is refused at import. */
export const ALLOWED = ['clsx', 'd3-ease', 'd3-scale', 'd3-shape', 'lucide-react', 'motion', 'react', 'react-colorful', 'zustand', '@gripforgeai/styleguide']

/** What the styleguide gives: an unknown name is refused at import. */
const STYLEGUIDE = new Set([...readFileSync(join(root, 'styleguide/index.d.ts'), 'utf8').matchAll(/export declare (?:const|function) (\w+)/g)].map((one) => one[1]))

const TYPES = ['string', 'number', 'integer', 'boolean', 'enum', 'color', 'asset', 'action', 'list', 'object']
const LAYERS = ['hud', 'menu', 'loading', 'overlay']
const MB = 1024 * 1024
const CLOSED = [
	[/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/, 'a HUD has no access to the network'],
	[/\b(?:localStorage|sessionStorage|indexedDB)\b|document\s*\.\s*cookie/, 'a HUD keeps no data: the game does'],
	[/\beval\s*\(|\bnew\s+Function\b/, 'a HUD builds no code'],
	[/\bwindow\s*\.\s*(?:top|parent|open|opener|location)\b/, 'a HUD cannot reach the page around it'],
	[/(?:from\s*|import\s*\(?\s*|url\(\s*|src\s*=\s*\{?\s*)["'`]?(?:https?:)?\/\/\w/, 'no remote address: put the file in the folder and import it']
]

/** Text without its comments, line numbers kept. */
const withoutComments = (text) =>
	text.replace(/\/\*[\s\S]*?\*\//g, (part) => part.replace(/[^\n]/g, ' ')).replace(/(^|[^:"'`])\/\/.*$/gm, '$1')

/**
 * Checks one HUD folder.
 * @param {string} folder - path of the folder.
 * @returns {{ errors: string[], warnings: string[] }} what prevents the import, and what is only advised.
 */
export function checkHud(folder) {
	const errors = []
	const warnings = []
	const files = filesOf(folder)
	const total = files.reduce((sum, file) => sum + statSync(join(folder, file)).size, 0)
	if (files.length > 400) errors.push(`${files.length} files: 400 at most`)
	if (total > 50 * MB) errors.push('more than 50 MB of files')
	for (const file of files) {
		if (statSync(join(folder, file)).size > 10 * MB) errors.push(`${file}: 10 MB at most`)
		if (file.split('/').includes('node_modules')) return { errors: ['remove node_modules: nothing is installed at import'], warnings }
	}

	if (!existsSync(join(folder, 'passport.json'))) return { errors: ['passport.json is missing'], warnings }
	let passport
	try {
		passport = readJson(join(folder, 'passport.json'))
	} catch (error) {
		return { errors: [`passport.json: ${error.message}`], warnings }
	}
	const hud = passport?.kits?.hud
	if (!/^[a-z0-9][a-z0-9._-]*$/.test(passport?.id ?? '')) errors.push('passport.json: "id" must be lowercase letters, digits, dots or dashes')
	if (!/^\d+\.\d+\.\d+/.test(passport?.version ?? '')) errors.push('passport.json: "version" must look like 1.0.0')
	if (!hud) return { errors: [...errors, 'passport.json: "kits.hud" is missing'], warnings }
	if (!LAYERS.includes(hud.layer)) errors.push(`passport.json: "layer" must be one of ${LAYERS.join(', ')}`)
	for (const group of ['props', 'values']) {
		for (const [name, field] of Object.entries(hud[group] ?? {})) {
			const at = `passport.json: ${group}.${name}`
			if (!TYPES.includes(field.type)) errors.push(`${at}: unknown type "${field.type}"`)
			if (!('default' in field)) errors.push(`${at}: "default" is missing`)
			if (field.type === 'enum' && !field.values?.includes(field.default)) errors.push(`${at}: "default" must be one of "values"`)
		}
	}

	if (!files.includes('index.tsx')) return { errors: [...errors, 'index.tsx is missing: a HUD is a React component'], warnings }
	if (!new RegExp(`export\\s+(?:function|const)\\s+${hud.export}\\b`).test(readFileSync(join(folder, 'index.tsx'), 'utf8')))
		errors.push(`index.tsx: "${hud.export}" is not exported (passport.json "export")`)

	for (const file of files.filter((one) => /\.(?:tsx?|jsx?|css)$/.test(one))) {
		const lines = withoutComments(readFileSync(join(folder, file), 'utf8')).split('\n')
		const code = lines.join('\n')
		for (const { 1: list, index } of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]@gripforgeai\/styleguide['"]/g)) {
			const at = `${file}:${code.slice(0, index).split('\n').length}`
			if (!hud.uses?.['@gripforgeai/styleguide']) errors.push(`${at}: declare "uses": { "@gripforgeai/styleguide": { "asset": "00000000-0000-4000-8000-0000000c0003", "version": "^2" } } in kits.hud of passport.json`)
			for (const one of list.split(',').map((part) => part.trim().split(/\s+as\s+/)[0]).filter((name) => name && !name.startsWith('type ')))
				if (!STYLEGUIDE.has(one)) errors.push(`${at}: the styleguide has no "${one}" (see styleguide/index.d.ts)`)
		}
		lines.forEach((line, index) => {
			const at = `${file}:${index + 1}`
			for (const [pattern, reason] of CLOSED) if (pattern.test(line)) errors.push(`${at}: ${reason}`)
			const name = /(?:from|^\s*import)\s*['"]([^'"./][^'"]*)['"]/.exec(line)?.[1]
			const packageName = name?.startsWith('@') ? name.split('/').slice(0, 2).join('/') : name?.split('/')[0]
			if (packageName && !ALLOWED.includes(packageName)) errors.push(`${at}: the package "${packageName}" is not allowed (${ALLOWED.join(', ')})`)
			if (file.endsWith('.css') && /\b\d*\.?\d+(?:px|rem|vw|vh)\b/.test(line)) warnings.push(`${at}: write sizes as calc(N * var(--gf-px)), so the HUD fits every screen`)
		})
	}

	const languages = files.filter((file) => /^i18n\/[\w-]+\.json$/.test(file))
	if (languages.length && !languages.includes('i18n/en.json')) warnings.push('i18n/en.json is missing: it is the fallback language')
	const keys = languages.map((file) => [file, Object.keys(readJson(join(folder, file)))])
	for (const [file, own] of keys) for (const [other, theirs] of keys) for (const key of theirs) if (!own.includes(key)) warnings.push(`${file}: "${key}" is missing (present in ${other})`)

	if (!files.includes('preview.json')) warnings.push('preview.json is missing: the HUD will be shown with its default values')
	else if (!Object.keys(readJson(join(folder, 'preview.json')).scenarios ?? {}).length) warnings.push('preview.json: no scenario')
	return { errors, warnings }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	let failed = false
	for (const name of hudNames()) {
		const { errors, warnings } = checkHud(join(root, 'huds', name))
		for (const one of errors) console.error(`error    ${name}/${one}`)
		for (const one of warnings) console.warn(`warning  ${name}/${one}`)
		if (!errors.length) console.log(`ok       ${name}`)
		failed ||= errors.length > 0
	}
	process.exitCode = failed ? 1 : 0
}
