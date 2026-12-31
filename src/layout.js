import { pack } from './packing.js'
// Lengths are integer millionths of a millimetre. One inch is exactly 25.4 mm.
export const scale = { mm: 1e6, cm: 1e7, in: 254e5 }
export const defaults = { pw: 185e6, ph: 220e6, sw: 30e6, sh: 30e6, gap: 15e6, wanted: 0 }
/** @typedef {typeof defaults} Job */
/** @typedef {keyof typeof scale} Unit */
/** @param {string} text */
export function normalize(text) {
  return text
    .trim()
    .replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15))
    .replace(/[٫,]/g, '.')
}
/** @param {string} input @param {keyof Job} field @param {Unit} unit */
export function parse(input, field, unit) {
  const text = normalize(input)
  if (field === 'wanted') return /^\d*$/.test(text) && +text <= 1e9 ? +text : NaN
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(text)) return NaN
  const n = Math.round(+text * scale[unit])
  return n <= 1e4 * scale.mm && (n >= 10000 || (field === 'gap' && +text === 0)) ? n : NaN
}
/** @param {number} length @param {Unit} unit */
export const display = (length, unit) => String(+(length / scale[unit]).toFixed(unit === 'mm' ? 7 : 9))
/** @typedef {'manual'|'auto'|'full'} Mode */
/** @param {Job} job @param {Mode} mode */
export function calculate({ pw, ph, sw, sh, gap, wanted }, mode = 'manual') {
  if (
    ![pw, ph, sw, sh, gap, wanted].every(Number.isSafeInteger) ||
    [pw, ph, sw, sh].some((n) => n < 10000 || n > 1e10) ||
    gap < 0 ||
    gap > 1e10 ||
    wanted < 0 ||
    wanted > 1e9
  )
    return null
  const spacing = mode === 'full' ? 0 : gap
  const { blocks, total } = pack(pw, ph, sw, sh, spacing, mode !== 'manual')
  if (!total) return null
  const usedW = Math.max(...blocks.map((b) => b.x + b.cols * b.w)) - spacing
  const usedH = Math.max(...blocks.map((b) => b.y + b.rows * b.h)) - spacing
  const remW = pw - usedW,
    remH = ph - usedH
  const sheets = Math.ceil(wanted / total),
    actual = sheets * total
  const normal = blocks.reduce((n, b) => n + (b.w === sw + spacing ? b.cols * b.rows : 0), 0)
  const turned = total - normal
  const covered = BigInt(sw) * BigInt(sh) * BigInt(total)
  const stock = BigInt(pw) * BigInt(ph)
  const usage =
    covered === stock ? 100 : Math.min(99.99999999999999, (100 * Number(covered)) / Number(stock))
  return {
    blocks,
    spacing,
    normal,
    turned,
    cols: blocks[0].cols,
    rows: blocks[0].rows,
    total,
    usedW,
    usedH,
    remW,
    remH,
    x: remW / 2,
    y: remH / 2,
    sheets,
    actual,
    extra: actual - wanted,
    usage,
  }
}
/** @param {number} usage */
export function percent(usage) {
  if (usage === 100) return '100%'
  if (usage >= 99.95) return '>99.9%'
  return usage < 0.05 ? '<0.1%' : Number(usage.toFixed(1)) + '%'
}
/** @typedef {NonNullable<ReturnType<typeof calculate>>} Result */
