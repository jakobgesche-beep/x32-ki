/**
 * X32 .scn file parser & serializer.
 *
 * X32 scene files are line-based OSC-style text:
 *   /path/to/param value
 * Values can be: numbers (int/float), strings (quoted), ON/OFF
 */

export interface X32Param {
  path: string
  value: string | number | boolean
}

export interface X32Scene {
  params: X32Param[]
  raw: string
}

export interface X32ChannelConfig {
  number: number       // 1-32
  name: string
  fader: number        // 0.0–1.0 (0.75 = 0dB)
  mute: boolean
  pan: number          // -100 to +100
  eq: X32EQBand[]
  gate: { on: boolean; threshold: number; ratio: number }
  comp: { on: boolean; threshold: number; ratio: number; attack: number; release: number }
  sends: X32Send[]
}

export interface X32EQBand {
  band: number   // 1-4
  type: number
  freq: number
  gain: number
  q: number
}

export interface X32Send {
  bus: number    // 1-16
  level: number
  on: boolean
}

// ─── Parser ─────────────────────────────────────────────────────────────────

export function parseScene(raw: string): X32Scene {
  const params: X32Param[] = []

  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const spaceIdx = trimmed.indexOf(' ')
    if (spaceIdx === -1) continue

    const path = trimmed.slice(0, spaceIdx)
    const rawVal = trimmed.slice(spaceIdx + 1).trim()
    params.push({ path, value: parseValue(rawVal) })
  }

  return { params, raw }
}

function parseValue(raw: string): string | number | boolean {
  if (raw === 'ON') return true
  if (raw === 'OFF') return false
  if (raw.startsWith('"') && raw.endsWith('"')) return raw.slice(1, -1)
  const num = Number(raw)
  if (!isNaN(num)) return num
  return raw
}

// ─── Serializer ─────────────────────────────────────────────────────────────

export function serializeScene(scene: X32Scene): string {
  return scene.params
    .map(p => `${p.path} ${serializeValue(p.value)}`)
    .join('\n')
}

function serializeValue(v: string | number | boolean): string {
  if (typeof v === 'boolean') return v ? 'ON' : 'OFF'
  if (typeof v === 'string') return `"${v}"`
  return String(v)
}

// ─── High-level helpers ──────────────────────────────────────────────────────

export function getParam(scene: X32Scene, path: string): X32Param | undefined {
  return scene.params.find(p => p.path === path)
}

export function setParam(scene: X32Scene, path: string, value: string | number | boolean): X32Scene {
  const idx = scene.params.findIndex(p => p.path === path)
  const newParams = [...scene.params]
  if (idx >= 0) {
    newParams[idx] = { path, value }
  } else {
    newParams.push({ path, value })
  }
  const updated = { params: newParams, raw: '' }
  updated.raw = serializeScene(updated)
  return updated
}

export function extractChannelConfig(scene: X32Scene, ch: number): Partial<X32ChannelConfig> {
  const pad = String(ch).padStart(2, '0')
  const base = `/ch/${pad}`

  const name = getParam(scene, `${base}/config/name`)?.value as string | undefined
  const fader = getParam(scene, `${base}/mix/fader`)?.value as number | undefined
  const muteRaw = getParam(scene, `${base}/mix/on`)?.value
  const pan = getParam(scene, `${base}/mix/pan`)?.value as number | undefined

  const eq: X32EQBand[] = []
  for (let b = 1; b <= 4; b++) {
    const type = getParam(scene, `${base}/eq/${b}/type`)?.value as number | undefined
    const freq = getParam(scene, `${base}/eq/${b}/f`)?.value as number | undefined
    const gain = getParam(scene, `${base}/eq/${b}/g`)?.value as number | undefined
    const q = getParam(scene, `${base}/eq/${b}/q`)?.value as number | undefined
    if (type !== undefined) eq.push({ band: b, type: type ?? 0, freq: freq ?? 1000, gain: gain ?? 0, q: q ?? 1 })
  }

  return {
    number: ch,
    name: name ?? `CH ${ch}`,
    fader: fader ?? 0.75,
    mute: muteRaw === false,
    pan: pan ?? 0,
    eq,
  }
}

// ─── Validator ───────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export function validateScene(scene: X32Scene): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  for (const param of scene.params) {
    if (!param.path.startsWith('/')) {
      errors.push(`Ungültiger Pfad: "${param.path}" (muss mit / beginnen)`)
    }

    if (typeof param.value === 'number') {
      if (param.path.includes('/mix/fader') && (param.value < 0 || param.value > 1)) {
        errors.push(`Fader-Wert außerhalb [0,1]: ${param.path} = ${param.value}`)
      }
      if (param.path.includes('/eq/') && param.path.endsWith('/g') && Math.abs(param.value) > 15) {
        warnings.push(`Sehr starke EQ-Verstärkung: ${param.path} = ${param.value}dB`)
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings }
}

// ─── Scene Builder (für KI-Output) ──────────────────────────────────────────

export function buildBasicScene(config: {
  name: string
  channels: Array<{
    number: number
    name: string
    fader?: number
    pan?: number
    eqLow?: number
    eqMid?: number
    eqHigh?: number
    gateOn?: boolean
    compOn?: boolean
  }>
}): X32Scene {
  const params: X32Param[] = []

  for (const ch of config.channels) {
    const pad = String(ch.number).padStart(2, '0')
    const base = `/ch/${pad}`

    params.push({ path: `${base}/config/name`, value: ch.name })
    params.push({ path: `${base}/mix/fader`, value: ch.fader ?? 0.75 })
    params.push({ path: `${base}/mix/on`, value: true })
    params.push({ path: `${base}/mix/pan`, value: ch.pan ?? 0 })

    // EQ
    params.push({ path: `${base}/eq/1/type`, value: 3 })
    params.push({ path: `${base}/eq/1/f`, value: 100 })
    params.push({ path: `${base}/eq/1/g`, value: ch.eqLow ?? 0 })
    params.push({ path: `${base}/eq/2/type`, value: 3 })
    params.push({ path: `${base}/eq/2/f`, value: 1000 })
    params.push({ path: `${base}/eq/2/g`, value: ch.eqMid ?? 0 })
    params.push({ path: `${base}/eq/3/type`, value: 3 })
    params.push({ path: `${base}/eq/3/f`, value: 8000 })
    params.push({ path: `${base}/eq/3/g`, value: ch.eqHigh ?? 0 })

    // Gate & Compressor
    params.push({ path: `${base}/gate/on`, value: ch.gateOn ?? false })
    params.push({ path: `${base}/dyn/on`, value: ch.compOn ?? false })
  }

  const scene: X32Scene = { params, raw: '' }
  scene.raw = serializeScene(scene)
  return scene
}
