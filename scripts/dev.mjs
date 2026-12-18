// Shows a HUD while you write it: npm run dev [-- <name of a folder of huds/>]
// The page rebuilds at each save. The HUD runs in a closed iframe, as on GripForge: no network, no storage.
import { existsSync, watch } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { build } from 'esbuild'
import { checkHud } from './check.mjs'
import { filesOf, hudNames, readJson, root } from './huds.mjs'

/** The styleguide of the page, on the same React as the HUD: the game gives it the same way. */
const styleguide = {
	name: 'styleguide',
	setup({ onResolve, onLoad }) {
		onResolve({ filter: /^@gripforgeai\/styleguide$/ }, () => ({ path: 'styleguide', namespace: 'styleguide' }))
		onLoad({ filter: /.*/, namespace: 'styleguide' }, () => ({
			contents: `import * as React from 'react'
import { components } from './styleguide/ui.mjs'
module.exports = components({ React })`,
			resolveDir: root
		}))
	}
}

const names = hudNames()
const first = process.argv[2] ?? 'health-bar'
if (!names.includes(first)) throw new Error(`No HUD named "${first}" in huds/: ${names.join(', ')}`)
const port = Number(process.env.PORT) || 4400

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
/** JSON that can sit in a <script>. */
const inline = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')

/** The page of one HUD: everything inside, nothing to load. */
async function hudPage(name) {
	const folder = join(root, 'huds', name)
	const { errors } = checkHud(folder)
	if (errors.length) return `<pre style="color:#f66;font:16px monospace;white-space:pre-wrap">${escape(errors.join('\n'))}</pre>`
	const passport = readJson(join(folder, 'passport.json'))
	const texts = Object.fromEntries(
		filesOf(folder)
			.filter((file) => /^i18n\/[\w-]+\.json$/.test(file))
			.map((file) => [file.slice(5, -5), readJson(join(folder, file))])
	)
	const preview = existsSync(join(folder, 'preview.json')) ? readJson(join(folder, 'preview.json')) : {}
	const result = await build({
		stdin: {
			contents: `import { ${passport.kits.hud.export} as Hud } from './huds/${name}/index.tsx'
import { start } from './scripts/host.tsx'
start(Hud, ${JSON.stringify({ hud: passport.kits.hud, texts, scenarios: preview.scenarios ?? {} })})`,
			resolveDir: root,
			loader: 'tsx'
		},
		bundle: true,
		plugins: [styleguide],
		write: false,
		outdir: 'out',
		format: 'iife',
		jsx: 'automatic',
		define: { 'process.env.NODE_ENV': '"development"' },
		loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl', '.svg': 'dataurl', '.woff2': 'dataurl', '.mp3': 'dataurl', '.ogg': 'dataurl' },
		logLevel: 'silent'
	})
	const text = (extension) => result.outputFiles.find((file) => file.path.endsWith(extension))?.text ?? ''
	return `<!doctype html><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; media-src data:">
<style>${text('.css').replaceAll('</style', '<\\/style')}</style><div id="root"></div>
<script>${text('.js').replaceAll('</script', '<\\/script')}</script>`
}

/** The page around: choice of the HUD, example, language, screen and background. */
function shell(name) {
	const folder = join(root, 'huds', name)
	const options = (list, chosen) => list.map((one) => `<option${one === chosen ? ' selected' : ''}>${escape(one)}</option>`).join('')
	const scenarios = existsSync(join(folder, 'preview.json')) ? Object.keys(readJson(join(folder, 'preview.json')).scenarios ?? {}) : []
	const languages = filesOf(folder).flatMap((file) => /^i18n\/([\w-]+)\.json$/.exec(file)?.[1] ?? [])
	return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escape(name)} - HUD</title><style>
body { margin: 0; height: 100vh; display: flex; flex-direction: column; background: #14161a; color: #e8eaee; font: 15px system-ui; }
form { display: flex; flex-wrap: wrap; gap: 14px; padding: 12px 16px; }
main { flex: 1; min-height: 0; display: grid; place-items: center; container-type: size; padding: 0 16px; }
iframe { border: 0; width: min(100cqw, 100cqh * 16 / 9); aspect-ratio: 16 / 9; }
[data-screen=phone] iframe { width: min(60cqw, 60cqh * 19.5 / 9); aspect-ratio: 19.5 / 9; }
[data-back=scene] iframe { background: linear-gradient(#7fb2e5, #cfe3f2 55%, #5f7a4c 55%, #3d5233); }
[data-back=light] iframe { background: #f4f5f7; } [data-back=dark] iframe { background: #16181d; }
output { padding: 10px 16px; min-height: 20px; font-family: monospace; }
</style><form>
<label>HUD <select name="hud">${options(names, name)}</select></label>
<label>Example <select name="scenario">${options(scenarios)}</select></label>
<label>Language <select name="lang">${options(languages, 'en')}</select></label>
<label>Screen <select name="screen">${options(['computer', 'phone'])}</select></label>
<label>Background <select name="back">${options(['scene', 'light', 'dark'])}</select></label>
</form><main><iframe sandbox="allow-scripts" title="HUD" src="/hud/${encodeURIComponent(name)}"></iframe></main><output></output><script>
const form = document.forms[0], frame = document.querySelector('iframe'), log = document.querySelector('output');
const send = () => {
	document.body.dataset.screen = form.screen.value; document.body.dataset.back = form.back.value;
	frame.contentWindow.postMessage({ scenario: form.scenario.value, lang: form.lang.value }, '*');
};
form.addEventListener('change', (event) => event.target.name === 'hud' ? location.assign('/?hud=' + encodeURIComponent(form.hud.value)) : send());
addEventListener('message', (event) => {
	if (event.source !== frame.contentWindow) return;
	if (event.data.ready) send();
	if (event.data.trigger) log.textContent = 'trigger: ' + event.data.trigger;
	if (event.data.error) log.textContent = 'error: ' + event.data.error;
});
new EventSource('/changes').onmessage = () => { log.textContent = ''; frame.src = frame.src; };
send();
</script></html>`
}

const listeners = new Set()
let timer
watch(join(root, 'huds'), { recursive: true }, () => {
	clearTimeout(timer)
	timer = setTimeout(() => listeners.forEach((response) => response.write('data: changed\n\n')), 80)
})

createServer(async (request, response) => {
	const url = new URL(request.url, 'http://localhost')
	if (url.pathname === '/changes') {
		response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' })
		listeners.add(response)
		request.on('close', () => listeners.delete(response))
		return
	}
	const asked = url.pathname.startsWith('/hud/') ? decodeURIComponent(url.pathname.slice(5)) : (url.searchParams.get('hud') ?? first)
	if (!names.includes(asked) || (url.pathname !== '/' && !url.pathname.startsWith('/hud/'))) return response.writeHead(404).end('Not found')
	const page = url.pathname === '/' ? shell(asked) : await hudPage(asked).catch((error) => `<pre style="color:#f66">${escape(error.message)}</pre>`)
	response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(page)
}).listen(port, '127.0.0.1', () => console.log(`HUD "${first}": http://localhost:${port}`))
