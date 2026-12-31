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
/** @param {number} w @param {number} h @param {boolean} art @param {boolean} rotated */
function makeTile(w, h, art, rotated) {
  const side = Math.min(w, h)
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

  return rotated
    ? tile
        .replace('rotate(-14 50 50)', 'rotate(76 50 50)')
        .replace('#7653ef', '#147d79')
        .replace('#4c2bba', '#085755')
        .replace('#e8e2ff', '#c7f3ed')
        .replace('#6741d9', '#147d79')
        .replaceAll('#6543de', '#147d79')
    : tile
}
/** @param {Result} r */
export const denseSheet = (r) => r.blocks.some((b) => Math.max(b.cols, b.rows) > 260)
/** @param {Result} r @param {import('./packing.js').Block} block */
function* points(r, block) {
  for (let row = 0; row < block.rows; row++)
    for (let col = 0; col < block.cols; col++) {
      yield {
        x: display(r.x + block.x + col * block.w, 'mm'),
        y: display(r.y + block.y + row * block.h, 'mm'),
      }
    }
}
/** @param {Job} job @param {Result} r @param {boolean} art */
export function preview({ pw, ph, sw }, r, art) {
  const dense = denseSheet(r)
  const content = r.blocks
    .map((b, i) => {
      const w = (b.w - r.spacing) / mm,
        h = (b.h - r.spacing) / mm
      const x = (r.x + b.x) / mm,
        y = (r.y + b.y) / mm
      const turned = b.w - r.spacing !== sw
      const region =
        'width="' +
        (b.cols * b.w - r.spacing) / mm +
        '" height="' +
        (b.rows * b.h - r.spacing) / mm +
        '"'
      if (dense)
        return (
          '<rect x="' +
          x +
          '" y="' +
          y +
          '" ' +
          region +
          ' fill="' +
          (turned ? '#80ccc5' : '#c5b7ff') +
          '"/>'
        )
      const tile = makeTile(w, h, art, turned)
      const id = 'tile' + i
      if (r.total <= 250) {
        const grid = Array.from(
          points(r, b),
          (p) => '<use href="#' + id + '" x="' + p.x + '" y="' + p.y + '"/>',
        ).join('')
        return '<defs><g id="' + id + '">' + tile + '</g></defs>' + grid
      }
      return (
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ')"><defs><pattern id="' +
        id +
        '" patternUnits="userSpaceOnUse" width="' +
        b.w / mm +
        '" height="' +
        b.h / mm +
        '">' +
        tile +
        '</pattern></defs><rect ' +
        region +
        ' fill="url(#' +
        id +
        ')"/></g>'
      )
    })
    .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    pw / mm +
    ' ' +
    ph / mm +
    '">' +
    content +
    '</svg>'
  )
}
/** @param {Job} job @param {Result} r */
export function cutFile({ pw, ph }, r) {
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

  for (const b of r.blocks) {
    const w = display(b.w - r.spacing, 'mm'),
      h = display(b.h - r.spacing, 'mm')
    for (const point of points(r, b)) {
      svg += '<rect x="' + point.x + '" y="' + point.y + '" width="' + w + '" height="' + h + '"/>'
    }
  }
  return svg + '</g></svg>'
}
