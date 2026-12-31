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
/** @param {Job} job */
export function calculate({ pw, ph, sw, sh, gap, wanted }) {
  if (
    ![pw, ph, sw, sh, gap, wanted].every(Number.isSafeInteger) ||
    [pw, ph, sw, sh].some((n) => n < 10000 || n > 1e10) ||
    gap < 0 ||
    gap > 1e10 ||
    wanted < 0 ||
    wanted > 1e9
  )
    return null
  const cols = Math.floor((pw + gap) / (sw + gap)),
    rows = Math.floor((ph + gap) / (sh + gap))
  const total = cols * rows
  if (!total) return null
  const usedW = cols * (sw + gap) - gap,
    usedH = rows * (sh + gap) - gap
  const remW = pw - usedW,
    remH = ph - usedH
  const sheets = Math.ceil(wanted / total),
    actual = sheets * total
  return {
    cols,
    rows,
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
    usage: Math.min(100, 100 * ((cols * sw) / pw) * ((rows * sh) / ph)),
  }
}
/** @typedef {NonNullable<ReturnType<typeof calculate>>} Result */
