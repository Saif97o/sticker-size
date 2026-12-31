import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate, parse, display, defaults } from '../src/layout.js'
import { cutFile, preview } from '../src/graphics.js'
const layout = (changes) => calculate({ ...defaults, ...changes })
test('original defaults and order totals', () => {
  const { usage, ...result } = layout({ wanted: 250 })
  assert.deepEqual(result, {
    blocks: [{ x: 0, y: 0, w: 45e6, h: 45e6, cols: 4, rows: 5 }],
    spacing: 15e6,
    normal: 20,
    turned: 0,
    cols: 4,
    rows: 5,
    total: 20,
    usedW: 165e6,
    usedH: 210e6,
    remW: 20e6,
    remH: 10e6,
    x: 10e6,
    y: 5e6,
    sheets: 13,
    actual: 260,
    extra: 10,
  })
  assert.equal(usage.toFixed(1), '44.2')
  assert.equal(layout({}).sheets, 0)
  assert.equal(layout({ wanted: 20 }).extra, 0)
})
test('reject zero, empty, negative, non-finite, oversized and fractional inputs', () => {
  for (const n of [0, -1, Infinity, NaN, 1e11]) assert.equal(layout({ sw: n }), null)
  for (const text of ['', '١٢..٥', '0', '-1', '1e8', '+5', 'Infinity', '<svg>'])
    assert.ok(Number.isNaN(parse(text, 'pw', 'mm')))
  for (const text of ['-1', '1.5', '1000000001']) assert.ok(Number.isNaN(parse(text, 'wanted', 'mm')))
  assert.equal(layout({ sw: 186e6 }), null)
  assert.equal(layout({ wanted: 1.5 }), null)
  assert.equal(parse('', 'wanted', 'cm'), 0)
})
test('Arabic and Persian digits, decimal separators and unit stability', () => {
  assert.equal(parse('٣٠٫٥', 'sw', 'mm'), 30500000)
  assert.equal(parse('۲,۵۴', 'sh', 'cm'), parse('1', 'sh', 'in'))
  for (const unit of ['cm', 'in', 'mm'])
    for (const n of [1234567, 10000, 25400000, 10000000000])
      assert.equal(parse(display(n, unit), 'ph', unit), n)
})
test('exact decimal boundary, one item and zero gap', () => {
  assert.equal(layout({ pw: 300000, sw: 100000, gap: 0 }).cols, 3)
  assert.equal(layout({ pw: 30e6, ph: 30e6, gap: 300e6 }).total, 1)
  assert.equal(layout({ pw: 30e6, ph: 30e6, gap: 0 }).usage, 100)
})
test('all grids fit and cannot gain another row or column in the chosen orientation', () => {
  for (let i = 1; i <= 1500; i++) {
    const j = { ...defaults, sw: i * 12345, sh: i * 22012, gap: i * 1400, wanted: i * 9 }
    const r = calculate(j)
    assert.ok(r.usedW <= j.pw && r.usedH <= j.ph)
    assert.ok(r.usedW + j.gap + j.sw > j.pw && r.usedH + j.gap + j.sh > j.ph)
    assert.equal(r.usedW + r.x * 2, j.pw)
    assert.equal(r.usedH + r.y * 2, j.ph)
    assert.ok(r.actual >= j.wanted && r.extra < r.total)
  }
})
test('physical SVG includes only the correct cut paths', () => {
  const image = cutFile(defaults, layout({}))
  assert.match(image, /width="185mm" height="220mm"/)
  assert.match(image, /<rect x="10" y="5" width="30" height="30"/)
  assert.equal(image.match(/<rect /g).length, 20)
  assert.doesNotMatch(image, /ellipse|script|href/)
})
test('dense sheets never allocate a node for every sticker', () => {
  const j = { ...defaults, pw: 1e10, ph: 1e10, sw: 1e4, sh: 1e4, gap: 0 }
  const r = calculate(j)
  assert.equal(r.total, 1e12)
  assert.ok(preview(j, r, true).length < 1000)
  assert.throws(() => cutFile(j, r), RangeError)
})
