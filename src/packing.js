// A virtual gutter on the right and bottom of both stock and pieces makes
// every region additive. The last gutter is removed when drawing each grid.
/** @typedef {{x:number,y:number,w:number,h:number,cols:number,rows:number}} Block */
/** @typedef {{total:number,blocks:Block[]}} Plan */
/** @param {number} width @param {number} height @param {number} w @param {number} h */
function grid(width, height, w, h) {
  const cols = Math.floor(width / w),
    rows = Math.floor(height / h)
  return { total: cols * rows, blocks: cols * rows ? [{ x: 0, y: 0, w, h, cols, rows }] : [] }
}
/** @param {Plan} first @param {Plan} next @param {number} dx @param {number} dy @returns {Plan} */
function join(first, next, dx, dy) {
  return {
    total: first.total + next.total,
    blocks: [...first.blocks, ...next.blocks.map((b) => ({ ...b, x: b.x + dx, y: b.y + dy }))],
  }
}
/** @param {Plan} p @returns {Plan} */
function transpose(p) {
  return {
    total: p.total,
    blocks: p.blocks.map(({ x, y, w, h, cols, rows }) => ({
      x: y,
      y: x,
      w: h,
      h: w,
      cols: rows,
      rows: cols,
    })),
  }
}
// Compare all horizontal bands using the longer pitch as loop variable.
// Only materialize the winning pair, even for very dense grids.
/** @param {number} W @param {number} H @param {number} a @param {number} b */
function bands(W, H, a, b) {
  const wide = Math.floor(W / b),
    narrow = Math.floor(W / a)
  let count = 0,
    cut = 0
  for (let i = 0; i <= Math.floor(H / b); i++) {
    const n = i * narrow + Math.floor((H - i * b) / a) * wide
    if (n > count) {
      count = n
      cut = i * b
    }
  }
  return join(grid(W, cut, a, b), grid(W, H - cut, b, a), 0, cut)
}
// All distinct useful straight cuts are sums of the two pitches. Large
// problems use the linear band solver instead of allocating a large DP table.
/** @param {number} limit @param {number} a @param {number} b */
function cuts(limit, a, b) {
  if (limit / a > 60) return []
  const points = new Set([0])
  for (let x = 0; x <= limit; x += a)
    for (let y = x; y <= limit; y += b) {
      points.add(y)
      if (points.size > 80) return []
    }
  return [...points].sort((x, y) => x - y)
}
/** @param {number[]} positions @param {number} length */
function snap(positions, length) {
  let lo = 0,
    hi = positions.length
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1
    if (positions[mid] <= length) lo = mid
    else hi = mid
  }
  return positions[lo]
}
/** @param {number} W @param {number} H @param {number} a @param {number} b */
function optimize(W, H, a, b) {
  const first = grid(W, H, a, b),
    other = grid(W, H, b, a)
  let best = other.total > first.total ? other : first
  if (a === b || !best.total) return best
  const upper = Number((BigInt(W) * BigInt(H)) / (BigInt(a) * BigInt(b)))
  if (best.total === upper) return best
  for (const candidate of [bands(W, H, a, b), transpose(bands(H, W, a, b))]) {
    if (candidate.total > best.total) best = candidate
  }
  const points = cuts(H, a, b)
  if (best.total === upper || !points.length) return best
  /** @type {Map<string,Plan>} */
  const memo = new Map()
  /** @param {number} width @param {number} height @returns {Plan} */
  function solve(width, height) {
    const w = snap(points, width),
      h = snap(points, height)
    const key = w + ',' + h
    const saved = memo.get(key)
    if (saved) return saved
    const base = grid(w, h, a, b),
      rotated = grid(w, h, b, a)
    let winner = base.total >= rotated.total ? base : rotated
    const bound = Math.ceil((w / a) * (h / b))
    // Four interlocking pieces can beat any straight split (e.g. 3×2 on 5×5).
    if (w >= a + b && h >= a + b && winner.total < 4) {
      const v = grid(a, b, a, b),
        u = grid(b, a, b, a)
      winner = join(join(join(u, v, b, 0), u, a, b), v, 0, a)
    }
    for (const vertical of [false, true]) {
      const side = vertical ? w : h
      for (const cut of points) {
        if (!cut) continue
        if (cut > side / 2 || winner.total >= bound) break
        const left = vertical ? solve(cut, h) : solve(w, cut)
        const right = vertical ? solve(w - cut, h) : solve(w, h - cut)
        if (left.total + right.total > winner.total) {
          winner = join(left, right, vertical ? cut : 0, vertical ? 0 : cut)
        }
      }
    }
    memo.set(key, winner)
    return winner
  }
  const mixed = solve(W, H)
  return mixed.total > best.total ? mixed : best
}
/** @param {number} pw @param {number} ph @param {number} sw @param {number} sh @param {number} gap @param {boolean} auto */
export function pack(pw, ph, sw, sh, gap, auto) {
  const W = pw + gap,
    H = ph + gap,
    a = sw + gap,
    b = sh + gap
  if (!auto) return grid(W, H, a, b)
  // The same canonical problem is solved after swapping either dimension pair.
  const plan = optimize(Math.min(W, H), Math.max(W, H), Math.min(a, b), Math.max(a, b))
  return W > H ? transpose(plan) : plan
}
