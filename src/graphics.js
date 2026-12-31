import { scale, display } from './layout.js'
/** @typedef {import('./layout.js').Job} Job */
/** @typedef {import('./layout.js').Result} Result */
const mm = scale.mm
export const exportLimit = 10000
// The registration star doubles as an orientation cue in the color preview.
// This sample art never enters cutFile or the print document.
const spokes = Array.from(
  { length: 8 },
  (_, i) => '<path d="M41 11h18v42H41z" transform="rotate(' + i * 45 + ' 50 50)"/>',
).join('')
const motif =
  '<g fill="#fff6db">' +
  spokes +
  '</g><g fill="#19362c"><ellipse cx="45" cy="46" rx="2.2" ry="4"/><ellipse cx="55" cy="46" rx="2.2" ry="4"/></g><path d="M41 54q9 11 18 0" fill="none" stroke="#19362c" stroke-width="3" stroke-linecap="round"/>'
/** @param {number} w @param {number} h @param {boolean} art @param {boolean} rotated */
function makeTile(w, h, art, rotated) {
  const side = Math.min(w, h)
  const color = rotated ? '#147260' : '#f75c27'
  const angle = rotated ? 78 : -12
  const base = '<rect width="' + w + '" height="' + h + '" fill="' + (art ? color : '#f9fbf8') + '"/>'
  const proof =
    '<rect x="' +
    side * 0.01 +
    '" y="' +
    side * 0.01 +
    '" width="' +
    (w - side * 0.02) +
    '" height="' +
    (h - side * 0.02) +
    '" fill="none" stroke="' +
    (rotated ? '#095046' : '#a53612') +
    '" stroke-width="' +
    side * 0.017 +
    '" stroke-dasharray="' +
    side * 0.075 +
    ' ' +
    side * 0.035 +
    '"/>'
  const graphic =
    '<g transform="translate(' +
    (w - side) / 2 +
    ' ' +
    (h - side) / 2 +
    ') scale(' +
    side / 100 +
    ') rotate(' +
    angle +
    ' 50 50)">' +
    motif +
    '</g>'
  return base + (art ? graphic : proof)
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
          (turned ? '#80ccc5' : '#f9af83') +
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
