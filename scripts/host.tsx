// The game's side, for the development page only: gives the HUD its settings, values and texts, and plays the examples
// of preview.json. Never part of the ZIP.
import { Component, useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

type Values = Record<string, unknown>
type Step = { at?: number; props?: Values; values?: Values; vars?: Record<string, string> }
type Data = {
	hud: { props?: Record<string, { default: unknown }>; values?: Record<string, { default: unknown }>; cssVars?: Record<string, { default?: string }> }
	texts: Record<string, Record<string, unknown>>
	scenarios: Record<string, { props?: Values; steps?: Step[] }>
}

/** A neutral theme: on GripForge, the game gives its own. */
const THEME: Record<string, string> = {
	'--gf-text': '#f3f4f6',
	'--gf-muted': '#b3b8c2',
	'--gf-panel': 'rgb(20 22 28 / 82%)',
	'--gf-border': 'rgb(255 255 255 / 16%)',
	'--gf-line': 'rgb(255 255 255 / 14%)',
	'--gf-accent': '#4f8cff',
	'--gf-accent-text': '#ffffff',
	'--gf-font': 'system-ui, sans-serif'
}
const tell = (message: object) => parent.postMessage(message, '*')
const defaults = (fields: Record<string, { default: unknown }> = {}): Values => Object.fromEntries(Object.entries(fields).map(([name, field]) => [name, field.default]))
const setVars = (vars: Record<string, string | undefined>) => {
	for (const [name, value] of Object.entries(vars)) if (value !== undefined) document.documentElement.style.setProperty(name, value)
}
/** One pixel of a 1920 x 1080 screen, on this screen. */
const measure = () => setVars({ '--gf-px': `${Math.min(innerWidth / 1920, innerHeight / 1080) || 1}px` })

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
	override state = { failed: false }
	static getDerivedStateFromError = () => ({ failed: true })
	override componentDidCatch(error: Error) {
		tell({ error: error.message })
	}
	override render() {
		return this.state.failed ? null : this.props.children
	}
}

function Host({ Hud, data }: { Hud: ComponentType<any>; data: Data }) {
	const [{ scenario, lang }, setChoice] = useState({ scenario: '', lang: 'en' })
	const [step, setStep] = useState<{ props: Values; values: Values }>({ props: {}, values: {} })
	useEffect(() => {
		const listen = (event: MessageEvent) => event.source === parent && setChoice(event.data)
		addEventListener('message', listen)
		tell({ ready: true })
		return () => removeEventListener('message', listen)
	}, [])
	useEffect(() => {
		const played = data.scenarios[scenario]
		setStep({ props: played?.props ?? {}, values: {} })
		const timers = (played?.steps ?? []).map((one) =>
			setTimeout(() => {
				setVars(one.vars ?? {})
				setStep((now) => ({ props: { ...now.props, ...one.props }, values: { ...now.values, ...one.values } }))
			}, (one.at ?? 0) * 1000)
		)
		return () => timers.forEach(clearTimeout)
	}, [scenario])
	const t = useMemo(() => {
		const rules = new Intl.PluralRules(lang)
		return (key: string, values: Values = {}) => {
			const found = data.texts[lang]?.[key] ?? data.texts.en?.[key] ?? key
			const text = Array.isArray(found) ? found[rules.select(Number(values.count ?? 0)) === 'one' ? 0 : found.length - 1] : found
			return String(text).replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole))
		}
	}, [lang])
	return <Hud config={{ ...defaults(data.hud.props), ...step.props }} values={{ ...defaults(data.hud.values), ...step.values }} t={t} lang={lang} trigger={(name: string) => tell({ trigger: name })} />
}

export function start(Hud: ComponentType<any>, data: Data) {
	setVars({ ...THEME, ...Object.fromEntries(Object.entries(data.hud.cssVars ?? {}).map(([name, one]) => [name, one.default])) })
	measure()
	addEventListener('resize', measure)
	createRoot(document.getElementById('root')!).render(
		<Guard>
			<Host Hud={Hud} data={data} />
		</Guard>
	)
}
