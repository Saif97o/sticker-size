import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate, percent } from '../src/layout.js'
import { cutFile, preview } from '../src/graphics.js'
const mm = 1e6
function job(pw, ph, sw, sh, gap = 0) {
  return {
    pw: Math.round(pw * mm),
    ph: Math.round(ph * mm),
    sw: Math.round(sw * mm),
    sh: Math.round(sh * mm),
    gap: Math.round(gap * mm),
    wanted: 251,
  }
}
test('a mixed layout fills an exact-size sheet and restores the original gap', () => {
  const j = job(100, 120, 60, 40, 15)
  const r = calculate(j, 'full')
  assert.deepEqual(
    [r.normal, r.turned, r.total, r.usage, r.sheets, r.extra, r.spacing],
    [3, 2, 5, 100, 51, 4, 0],
  )
  assert.equal(calculate(j, 'auto').spacing, 15 * mm)
  assert.equal(calculate({ ...j, gap: 0 }, 'manual').total, 3)
  const svg = cutFile(j, r)
  assert.equal(svg.match(/width="60" height="40"/g).length, 3)
  assert.equal(svg.match(/width="40" height="60"/g).length, 2)
  assert.equal(preview(j, r, true).match(/<use /g).length, 5)
})
test('fit can depend entirely on rotation, or be impossible in both orientations', () => {
  const j = job(100, 200, 170, 90)
  assert.equal(calculate(j, 'manual'), null)
  assert.equal(calculate(j, 'auto').turned, 1)
  assert.equal(calculate({ ...j, sw: 201 * mm }, 'full'), null)
})
test('interlocking pieces on a square do not round up to full coverage', () => {
  const r = calculate(job(100, 100, 60, 40), 'full')
  assert.equal(r.total, 4)
  assert.equal(percent(r.usage), '96%')
  assert.equal(percent(calculate(job(100, 100, 99.99999, 100), 'full').usage), '>99.9%')
})
test('A4 across all orientations with mixed pieces', () => {
  const r = calculate(job(210, 297, 50, 30), 'auto')
  assert.ok(r.total >= 40)
  assert.equal(r.total, r.normal + r.turned)
})
test('1,000 dimension sets keep the same capacity under all four axis swaps and maintain all clearances', () => {
  for (let i = 1; i <= 1000; i++) {
    const j = job(
      40 + ((i * 7) % 234),
      40 + ((i * 11) % 307),
      8.5 + ((i * 17) % 93),
      9.75 + ((i * 19) % 80),
      (i % 9) * 0.5,
    )
    const mode = i % 3 === 0 ? 'full' : 'auto'
    const r = calculate(j, mode)
    const spacing = mode === 'full' ? 0 : j.gap
    const flip = { ...j, sw: j.sh, sh: j.sw }
    for (const v of [j, flip]) {
      for (const v2 of [v, { ...v, pw: v.ph, ph: v.pw }]) {
        assert.equal(calculate(v2, mode)?.total, r?.total)
      }
      assert.ok((r?.total ?? 0) >= (calculate({ ...v, gap: spacing }, 'manual')?.total ?? 0))
    }
    if (!r) continue
    const rects = Array.from(
      cutFile(j, r).matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g),
      (m) => m.slice(1).map((v) => Math.round(Number(v) * mm)),
    )
    assert.equal(rects.length, r.total)
    assert.equal(r.total, r.normal + r.turned)
    assert.ok(r.usage <= 100 && r.usage > 0)
    for (let k = 0; k < rects.length; k++) {
      const [x, y, w, h] = rects[k]
      assert.ok((w === j.sw && h === j.sh) || (h === j.sw && w === j.sh))
      assert.ok(x >= 0 && y >= 0 && x + w <= j.pw && y + h <= j.ph)
      for (let l = 0; l < k; l++) {
        const [a, b, c, d] = rects[l]
        assert.ok(
          a + c + spacing <= x || x + w + spacing <= a || b + d + spacing <= y || y + h + spacing <= b,
        )
      }
    }
  }
})
test('large rectangular layouts use bounded memory', () => {
  const j = job(10000, 9999.75, 0.01, 0.03)
  const r = calculate(j, 'full')
  assert.ok(r.blocks.length <= 2)
  assert.equal(calculate({ ...j, pw: j.ph, ph: j.pw }, 'auto').total, r.total)
  assert.ok(preview(j, r, true).length < 1000)
})
