export const gradientPresets = [
  {
    title: 'Black to transparent to black',
    value:
      'linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.5) 100%)',
  },
  {
    title: 'Black to transparent, horizontal',
    value:
      'linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.5) 100%), linear-gradient(90deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 50%)',
  },
] as const

export const legacyGradients: Record<string, string> = {
  blackTransparentBlack: gradientPresets[0].value,
  blackTransparentHorizontal: gradientPresets[1].value,
}

export type GradientStop = {
  color: string
  opacity: number
  position: number
}

export type GradientValue = {
  type: 'linear' | 'radial'
  angle: number
  stops: GradientStop[]
}

export const defaultGradient: GradientValue = {
  type: 'linear',
  angle: 180,
  stops: [
    {color: '#000000', opacity: 0.5, position: 0},
    {color: '#000000', opacity: 0, position: 100},
  ],
}

export function resolveGradient(value: string | undefined) {
  if (!value) return ''
  return legacyGradients[value] || value
}

export function isSafeGradient(value: string) {
  if (!value || value.length > 500) return false
  if (legacyGradients[value]) return true
  if (/url\s*\(|expression|javascript|@import|[;{}<>\\'"]/i.test(value)) return false
  if (!/^[a-z0-9#(),.%\s/+-]+$/i.test(value)) return false
  return /^(?:(?:linear|radial)-gradient\([^()]*(?:\([^()]*\)[^()]*)*\)\s*,?\s*)+$/i.test(value)
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function hexToRgb(hex: string) {
  const value = hex.replace('#', '')
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  }
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')}`
}

function stopCss(stop: GradientStop) {
  const {r, g, b} = hexToRgb(stop.color)
  return `rgba(${r}, ${g}, ${b}, ${Number(stop.opacity.toFixed(2))}) ${Math.round(stop.position)}%`
}

export function gradientCss(gradient: GradientValue) {
  const stops = [...gradient.stops]
    .sort((a, b) => a.position - b.position)
    .map(stopCss)
    .join(', ')
  if (gradient.type === 'radial') return `radial-gradient(circle, ${stops})`
  return `linear-gradient(${Math.round(gradient.angle)}deg, ${stops})`
}

function parseStop(value: string): GradientStop | null {
  const match = value
    .trim()
    .match(
      /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)\s+(\d+(?:\.\d+)?)%$|^#([0-9a-fA-F]{6})\s+(\d+(?:\.\d+)?)%$/,
    )
  if (!match) return null
  if (match[6]) {
    return {color: `#${match[6].toLowerCase()}`, opacity: 1, position: clamp(Number(match[7]), 0, 100)}
  }
  return {
    color: rgbToHex(Number(match[1]), Number(match[2]), Number(match[3])),
    opacity: clamp(match[4] === undefined ? 1 : Number(match[4]), 0, 1),
    position: clamp(Number(match[5]), 0, 100),
  }
}

export function parseGradient(value: string | undefined): GradientValue | null {
  const css = resolveGradient(value)
  if (!css || /\)\s*,\s*(?:linear|radial)-gradient/i.test(css)) return null

  const linear = css.match(/^linear-gradient\(\s*(-?\d+(?:\.\d+)?)deg\s*,\s*(.+)\)$/i)
  const radial = css.match(/^radial-gradient\(\s*circle\s*,\s*(.+)\)$/i)
  const body = linear?.[2] || radial?.[1]
  if (!body) return null

  const stops = body.split(/,(?![^(]*\))/).map(parseStop)
  if (stops.some((stop) => !stop) || stops.length < 2) return null

  return {
    type: linear ? 'linear' : 'radial',
    angle: linear ? clamp(Number(linear[1]), -360, 360) : 180,
    stops: stops as GradientStop[],
  }
}
