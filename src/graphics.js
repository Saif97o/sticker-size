import { scale, display } from './layout.js'
/** @typedef {import('./layout.js').Job} Job */
/** @typedef {import('./layout.js').Result} Result */
const mm = scale.mm
export const exportLimit = 10000
// Reuse a single vector motif even on dense sheets.
const flower = Array.from(
  { length: 12 },
  (_, i) => '<ellipse cx="50" cy="32" rx="9" ry="17" transform="rotate(' + 30 * i + ' 50 50)"/>',
).join('')
const motif =
  '<g transform="rotate(-14 50 50)" fill="white">' +
  flower +
  '<circle cx="50" cy="50" r="21"/><g fill="#6543de"><ellipse cx="44" cy="45" rx="2.7" ry="4.8"/><ellipse cx="56" cy="45" rx="2.7" ry="4.8"/></g><path d="M39 54 Q49 69 61 54" fill="none" stroke="#6543de" stroke-width="3.4" stroke-linecap="round"/></g>'
/** @param {Job} job @param {Result} r @param {boolean} art */
export function preview({ sw, sh, pw, ph, gap }, r, art) {
  const [w, h, g] = [sw / mm, sh / mm, gap / mm]
  const side = Math.min(w, h),
    x = r.x / mm,
    y = r.y / mm
  const sparse = Math.max(r.cols, r.rows) <= 260
  const tile =
    '<rect width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    (art ? '#7653ef' : '#e8e2ff') +
    '"/>' +
    '<rect x="' +
    side * 0.02 +
    '" y="' +
    side * 0.02 +
    '" width="' +
    (w - side * 0.04) +
    '" height="' +
    (h - side * 0.04) +
    '" fill="none" stroke="' +
    (art ? '#4c2bba' : '#6741d9') +
    '" stroke-width="' +
    side * 0.026 +
    '" stroke-dasharray="' +
    side * 0.06 +
    ' ' +
    side * 0.04 +
    '"/>' +
    (art
      ? '<g transform="translate(' +
        (w - side) / 2 +
        ' ' +
        (h - side) / 2 +
        ') scale(' +
        side / 100 +
        ')">' +
        motif +
        '</g>'
      : '')
  if (r.total <= 250) {
    const grid = Array.from(
      { length: r.total },
      (_, i) =>
        '<use href="#tile" x="' +
        (x + (i % r.cols) * (w + g)) +
        '" y="' +
        (y + Math.floor(i / r.cols) * (h + g)) +
        '"/>',
    ).join('')
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      pw / mm +
      ' ' +
      ph / mm +
      '"><defs><g id="tile">' +
      tile +
      '</g></defs>' +
      grid +
      '</svg>'
    )
  }
  const region = 'width="' + r.usedW / mm + '" height="' + r.usedH / mm + '"'
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    pw / mm +
    ' ' +
    ph / mm +
    '" width="100%" height="100%"><g transform="translate(' +
    x +
    ' ' +
    y +
    ')">' +
    (sparse
      ? '<defs><pattern id="tiles" patternUnits="userSpaceOnUse" width="' +
        (w + g) +
        '" height="' +
        (h + g) +
        '">' +
        tile +
        '</pattern></defs><rect ' +
        region +
        ' fill="url(#tiles)"/>'
      : '<rect ' + region + ' fill="#c5b7ff"/>') +
    '</g></svg>'
  )
}
/** @param {Job} job @param {Result} r */
export function cutFile({ pw, ph, sw, sh, gap }, r) {
  if (r.total > exportLimit) throw new RangeError('Cut count')
  const w = display(pw, 'mm'),
    h = display(ph, 'mm')
  let svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    'mm" height="' +
    h +
    'mm" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '"><g stroke="#111" stroke-width="0.1" fill="none">'
  for (let row = 0; row < r.rows; row++)
    for (let col = 0; col < r.cols; col++) {
      svg +=
        '<rect x="' +
        display(r.x + col * (sw + gap), 'mm') +
        '" y="' +
        display(r.y + row * (sh + gap), 'mm') +
        '" width="' +
        display(sw, 'mm') +
        '" height="' +
        display(sh, 'mm') +
        '"/>'
    }
  return svg + '</g></svg>'
}
