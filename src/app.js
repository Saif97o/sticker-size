import { defaults, parse, calculate, percent, display, scale } from './layout.js'
import { preview, cutFile, exportLimit, denseSheet } from './graphics.js'
import { words } from './words.js'

/** @typedef {import('./layout.js').Job} Job */
/** @typedef {import('./layout.js').Unit} Unit */
/** @typedef {keyof typeof words} Key */
/** @param {string} id */
const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id))
/** @param {string} id */
const input = (id) => /** @type {HTMLInputElement} */ (el(id))
/** @param {string} id @param {string|number} value */
const set = (id, value) => {
  const node = el(id)
  const changed = node.textContent !== String(value)
  if (!changed) return
  if (
    id === 'total' &&
    node.textContent !== '–' &&
    typeof node.animate === 'function' &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    node.animate(
      [
        { opacity: 0.6, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 160 },
    )
  }
  node.textContent = String(value)
}
/** @param {string} id @param {()=>void} action */
const on = (id, action) => el(id).addEventListener('click', action)
const fields = /** @type {(keyof Job)[]} */ (Object.keys(defaults))
const root = document.documentElement,
  panel = el('preview'),
  paper = el('paper')
const dialog = /** @type {HTMLDialogElement} */ (document.querySelector('dialog'))
const viewport = /** @type {HTMLElement} */ (document.querySelector('.viewport'))
const preset = /** @type {HTMLSelectElement} */ (el('preset'))
const key = 'sticker-size.settings.v2'
let job = { ...defaults },
  english = false,
  art = true,
  grid = true,
  zoom = 1,
  timer = 0
let dark = matchMedia('(prefers-color-scheme:dark)').matches
/** @type {Unit} */
let unit = 'mm'
/** @type {import('./layout.js').Mode} */
let mode = 'auto'
let result = calculate(job, mode)
try {
  const saved = JSON.parse(localStorage.getItem(key) || 'null')
  if (saved) {
    if (['auto', 'manual', 'full'].includes(saved.mode)) mode = saved.mode
    if (fields.every((id) => Number.isSafeInteger(saved.job?.[id])) && calculate(saved.job, mode)) {
      for (const id of fields) job[id] = saved.job[id]
    }
    if (Object.hasOwn(scale, saved.unit)) unit = saved.unit
    english = saved.english === true
    dark = saved.dark === true
    art = saved.art !== false
    grid = saved.grid !== false
  }
} catch {
  el('storage').hidden = false
}
let validJob = { ...job },
  validMode = mode
function save() {
  if (result) {
    validJob = { ...job }
    validMode = mode
  }
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ job: validJob, unit, english, dark, art, grid, mode: validMode }),
    )
  } catch {
    el('storage').hidden = false
  }
}
/** @param {Key} k */
const t = (k) => words[k][english ? 1 : 0]
/** @param {Key} k */
function toast(k) {
  clearTimeout(timer)
  set('toast', t(k))
  el('toast').hidden = false
  timer = window.setTimeout(() => (el('toast').hidden = true), 2600)
}
function translate() {
  root.dir = english ? 'ltr' : 'rtl'
  root.lang = english ? 'en' : 'ar'
  root.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#101d1a' : '#f6f5ef')
  document.title = t('title') + ' | Sticker Size'
  document.querySelector('meta[name=description]')?.setAttribute('content', t('desc'))
  const switcher = el('language').querySelector('span')
  if (switcher) {
    switcher.lang = english ? 'ar' : 'en'
    switcher.textContent = english ? 'العربية' : 'English'
  }
  el('theme').dataset.name = dark ? 'light' : 'dark'
  el('expand').dataset.name = panel.classList.contains('full') ? 'close' : 'expand'
  for (const node of document.querySelectorAll('[data-word]'))
    node.textContent = t(/** @type {Key} */ (node.getAttribute('data-word')))
  for (const node of document.querySelectorAll('[data-name],[data-label]')) {
    const label = t(
      /** @type {Key} */ (node.getAttribute('data-name') || node.getAttribute('data-label')),
    )
    node.setAttribute('aria-label', node.id === 'fit' ? node.textContent + ' · ' + label : label)
    if (node.hasAttribute('data-name')) node.setAttribute('title', label)
  }
  input('wanted').placeholder = t('example')
  el('toast').hidden = true
}
function syncFields() {
  for (const id of fields)
    input(id).value =
      id === 'wanted'
        ? job.wanted
          ? String(job.wanted)
          : ''
        : Number.isFinite(job[id])
          ? display(job[id], unit)
          : ''
  for (const node of document.querySelectorAll('.unit')) node.textContent = unit
  for (const node of document.querySelectorAll('[data-unit]'))
    node.setAttribute('aria-pressed', String(node.getAttribute('data-unit') === unit))
}
function size() {
  if (!result) return
  const w = viewport.clientWidth,
    h = viewport.clientHeight
  const inset = w < 460 ? 74 : 110
  const factor = Math.min((w - inset) / job.pw, (h - (w < 460 ? 68 : 92)) / job.ph) * zoom
  const width = Math.max(1, job.pw * factor),
    height = Math.max(1, job.ph * factor)
  const pitch = scale[unit] * factor
  const step = Math.pow(10, Math.floor(Math.log10(18 / pitch)))
  const spacing = [1, 2, 5, 10].map((n) => pitch * step * n).find((n) => n >= 12) || 18
  panel.style.setProperty('--pitch', spacing + 'px')
  panel.style.setProperty('--major', spacing * 5 + 'px')
  el('plane').style.width = Math.max(w, width + inset) + 'px'
  el('plane').style.height = Math.max(h, height + 68) + 'px'
  paper.style.width = width + 'px'
  paper.style.height = height + 'px'
  el('dimW').hidden = width < Math.max(80, measure(job.pw).length * 8 + 20)
  el('dimH').hidden = height < Math.max(80, measure(job.ph).length * 8 + 20)
  set('fit', Math.round(zoom * 100) + '%')
  el('fit').setAttribute('aria-label', el('fit').textContent + ' · ' + t('fit'))
  input('in').disabled = zoom >= 3
  input('out').disabled = zoom <= 0.5
}
/** @param {number} value */
function zoomTo(value) {
  zoom = value
  size()
  viewport.scrollLeft = ((viewport.scrollWidth - viewport.clientWidth) / 2) * (english ? 1 : -1)
  viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2
}
new ResizeObserver(size).observe(viewport)
/** @param {number} n */
const measure = (n) => display(n, unit) + ' ' + unit
/** @param {number} w @param {number} h */
const dims = (w, h) => display(w, unit) + ' × ' + measure(h)
const printStyle = document.createElement('style')
document.head.append(printStyle)
/** @param {Key|null} message @param {(keyof Job)[]} bad */
function validate(message, bad) {
  for (const id of fields) {
    input(id).setAttribute('aria-invalid', String(bad.includes(id)))
    if (bad.includes(id)) input(id).setAttribute('aria-describedby', 'error')
    else input(id).removeAttribute('aria-describedby')
  }
  el('error').hidden = !message
  set('error', message ? t(message) : '')
}

/** @param {import('./layout.js').Result} r */
const orientation = (r) => t(r.normal && r.turned ? 'mixed' : r.turned ? 'turned' : 'normal')
function updateMode() {
  for (const node of document.querySelectorAll('[data-mode]'))
    node.setAttribute('aria-pressed', String(node.id === mode))
  input('gap').disabled = mode === 'full'
  if (mode === 'full') input('gap').value = '0'
  set('modeHint', t(mode === 'full' ? 'fullHint' : mode === 'auto' ? 'autoHint' : 'manualHint'))
}
const modes = /** @type {const} */ (['manual', 'auto', 'full'])
for (const choice of modes) {
  on(choice, () => {
    if (!Number.isFinite(job.gap) && choice === 'full') job.gap = validJob.gap
    if (mode === 'full') input('gap').value = display(job.gap, unit)
    mode = choice
    render()
  })
}
function render() {
  updateMode()
  result = calculate(job, mode)
  const r = result,
    bad = fields.filter((id) => !Number.isFinite(job[id]))
  el('plane').hidden = !r
  const message = bad.length
    ? bad[0] === 'wanted'
      ? 'qtyError'
      : bad[0] === 'gap'
        ? 'gapError'
        : 'invalid'
    : r
      ? null
      : mode === 'manual'
        ? 'noFit'
        : 'noAutoFit'
  validate(message, bad.length ? bad : r ? [] : ['sw', 'sh'])
  const match = job.pw / scale.mm + ',' + job.ph / scale.mm
  preset.dir = 'ltr'
  preset.value = [...preset.options].some((o) => o.value === match) ? match : 'custom'
  for (const id of ['total', 'cols', 'rows', 'sheets', 'actual', 'extra']) {
    const n = r?.[/** @type {'total'|'cols'|'rows'|'sheets'|'actual'|'extra'} */ (id)]
    set(id, n ?? '–')
    el(id).classList.toggle('long', !!n && n >= 1e5)
  }
  const mixed = !!r?.normal && !!r.turned
  el('breakdown').hidden = !r || mode === 'manual' || job.sw === job.sh
  el('normal').parentElement?.toggleAttribute('hidden', mixed)
  el('turned').parentElement?.toggleAttribute('hidden', mixed)
  el('quickTotal').textContent = r ? String(r.total) : ''
  el('quickTotal').classList.toggle('long', !!r && r.total > 999999)
  el('mobileSummary').hidden = !r
  el('paperTag').textContent = r ? dims(job.pw, job.ph) : '–'
  panel.classList.toggle('plain', !grid)
  el('mat').setAttribute('aria-pressed', String(grid))
  el('summary').classList.toggle('largeCount', !!r && r.total >= 10000)
  el('cols').closest('.stats')?.classList.toggle('mixed', mixed)
  const labels = [
    ['cols', mixed ? t('normal') : t('cols')],
    ['rows', mixed ? t('turned') : t('rows')],
    ['rest', mixed ? t('restEdges') : t('rest')],
  ]
  for (const [id, label] of labels) {
    const node = el('summary').querySelector('[data-word="' + id + '"]')
    if (node) node.textContent = label
  }
  if (r) {
    set('layout', orientation(r))
    set('normal', r.normal)
    set('turned', r.turned)
    if (mixed) {
      set('cols', r.normal)
      set('rows', r.turned)
    }
  }
  set('usage', r ? percent(r.usage) : '–')
  root.style.setProperty('--usage', (r?.usage || 0) + '%')
  set('used', r ? dims(r.usedW, r.usedH) : '–')
  set('rest', r ? dims(r.remW, r.remH) : '–')
  set('margin', r ? dims(r.x, r.y) : '–')
  el('order').hidden = !r || !job.wanted
  el('qtyHint').hidden = !!job.wanted || !r
  for (const id of ['export', 'copy', 'print', 'fit', 'in', 'out']) input(id).disabled = !r
  el('art').setAttribute('aria-pressed', String(art))
  paper.hidden = !r
  const dense = r && denseSheet(r)
  el('notice').hidden = !!r && !dense
  set('notice', message ? t(message) : dense ? t('dense') : '')
  el('live').hidden = !r

  el('printSheet').replaceChildren()
  printStyle.textContent = ''
  if (r) {
    set('dimW', measure(job.pw))
    set('dimH', measure(job.ph))
    paper.setAttribute(
      'aria-label',
      t('preview') +
        ' ' +
        dims(job.pw, job.ph) +
        ', ' +
        (mixed ? r.normal + ' + ' + r.turned : r.cols + ' × ' + r.rows) +
        ' = ' +
        r.total,
    )
    // SVGs interpolate only validated numeric measurements and internal constants.
    el('drawing').innerHTML = preview(job, r, art)
    size()
  } else el('drawing').replaceChildren()
  save()
}
function preparePrint() {
  const r = result
  if (!r || r.total > exportLimit) return
  printStyle.textContent =
    '@page { size: ' + display(job.pw, 'mm') + 'mm ' + display(job.ph, 'mm') + 'mm; margin: 0; }'
  el('printSheet').innerHTML = cutFile(job, r)
}
window.addEventListener('beforeprint', preparePrint)
for (const id of fields) {
  input(id).addEventListener('input', () => {
    el('toast').hidden = true
    job[id] = parse(input(id).value, id, unit)
    render()
  })
}
for (const node of document.querySelectorAll('[data-unit]'))
  node.addEventListener('click', () => {
    if (fields.some((id) => !Number.isFinite(job[id]))) {
      el('error').scrollIntoView({ block: 'center' })
      return
    }
    unit = /** @type {Unit} */ (node.getAttribute('data-unit'))
    syncFields()
    render()
  })
preset.addEventListener('change', () => {
  if (preset.value === 'custom') {
    input('pw').focus()
    input('pw').select()
    return
  }
  const [w, h] = preset.value.split(',').map(Number)
  job.pw = w * scale.mm
  job.ph = h * scale.mm
  input('pw').value = display(job.pw, unit)
  input('ph').value = display(job.ph, unit)
  render()
})
/** @param {keyof Job} a @param {keyof Job} b */
function swap(a, b) {
  const first = input(a).value
  input(a).value = input(b).value
  input(b).value = first
  const n = job[a]
  job[a] = job[b]
  job[b] = n
  render()
}
on('swapPaper', () => swap('pw', 'ph'))
on('swapSticker', () => swap('sw', 'sh'))
on('reset', () => {
  job = { ...defaults }
  mode = 'auto'
  unit = 'mm'
  zoom = 1
  art = true
  grid = true
  syncFields()
  render()
  toast('resetDone')
})
el('settings').addEventListener('submit', (event) => {
  event.preventDefault()
  render()
  if (!result && mode === 'manual' && calculate(job, 'auto')) {
    compare()
    return
  }
  if (!result) {
    el('settings').querySelector('input[aria-invalid=true]')?.scrollIntoView({ block: 'center' })
    const field = /** @type {HTMLInputElement|null} */ (
      el('settings').querySelector('input[aria-invalid=true]')
    )
    field?.focus({ preventScroll: true })
    return
  }
  zoomTo(1)
  compare()
})
on('mat', () => {
  grid = !grid
  render()
})
on('enterQty', () => {
  input('wanted').focus()
  input('wanted').scrollIntoView({ block: 'center' })
})
on('goResult', () => {
  el('summary').focus({ preventScroll: true })
  el('summary').scrollIntoView({ block: 'start' })
})
function compare() {
  const options = el('options')
  options.replaceChildren()
  for (const choice of modes) {
    const r = calculate(job, choice)
    const button = document.createElement('button')
    button.type = 'button'
    button.disabled = !r
    button.dataset.choice = choice
    button.setAttribute('aria-pressed', String(choice === mode))
    const label = document.createElement('strong')
    label.textContent = t(choice)
    const action = document.createElement('b')
    action.textContent = !r ? t('noRoom') : t(mode === choice ? 'chosen' : 'selectPlan')
    const sizes = document.createElement('span')
    const gap = document.createElement('bdi')
    gap.dir = 'ltr'
    gap.textContent = measure(choice === 'full' ? 0 : job.gap)
    sizes.append(t('spacing') + ' ', gap)
    const info = document.createElement('span')
    if (r) {
      const pieces = document.createElement('bdi')
      pieces.textContent = String(r.total)
      info.append(pieces, ' ' + t('qtyShort') + ' · ')
      const pct = document.createElement('bdi')
      pct.dir = 'ltr'
      pct.textContent = percent(r.usage)
      info.append(pct)
      if (job.wanted) info.append(' · ' + t('sheets') + ' ' + r.sheets)
    }
    button.append(label, sizes, action, info)
    button.addEventListener('click', () => {
      dialog.close()
      el(choice).click()
      if (innerWidth < 1024) panel.scrollIntoView({ block: 'center' })
      toast('done')
    })
    options.append(button)
  }
  openDialog('compare', 'comparison')
}
on('theme', () => {
  dark = !dark
  translate()
  render()
})
on('language', () => {
  english = !english
  translate()
  render()
  zoomTo(zoom)
})
on('art', () => {
  art = !art
  render()
})
on('in', () => zoomTo(zoom + 0.25))
on('out', () => zoomTo(zoom - 0.25))
on('fit', () => zoomTo(1))
const expandIcon = el('expand').innerHTML
function expand() {
  const full = panel.classList.toggle('full')
  for (const node of document.querySelectorAll('header,footer,.details,form,#mobileSummary,.skip'))
    node.toggleAttribute('inert', full)
  const btn = el('expand')
  btn.innerHTML = full ? el('close').innerHTML : expandIcon
  btn.setAttribute('aria-expanded', String(full))
  translate()
  render()
  zoomTo(1)
  btn.focus()
}
on('expand', expand)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && panel.classList.contains('full')) expand()
})
/** @param {Key} title @param {string} content */
function openDialog(title, content) {
  set('dialogTitle', t(title))
  const limited = result && result.total > exportLimit
  for (const id of ['guide', 'printing', 'downloads', 'fallback', 'comparison'])
    el(id).hidden = id !== content
  el('limit').hidden = !limited || !['printing', 'downloads'].includes(content)
  input('svg').disabled = input('confirm').disabled = !!limited
  dialog.showModal()
}
on('help', () => openDialog('help', 'guide'))
on('close', () => dialog.close())
on('print', () => openDialog('print', 'printing'))
on('confirm', () => {
  dialog.close()
  preparePrint()
  window.print()
})
on('export', () => openDialog('export', 'downloads'))
function summary() {
  if (!result) return []
  const r = result
  return [
    [t('paper'), dims(job.pw, job.ph)],
    [t('sticker'), dims(job.sw, job.sh)],
    [t('mode'), t(mode)],
    [t('gap'), measure(r.spacing)],
    [t('layout'), orientation(r)],
    [t('normal'), r.normal],
    [t('turned'), r.turned],
    ...(r.normal && r.turned
      ? []
      : [
          [t('cols'), r.cols],
          [t('rows'), r.rows],
        ]),
    [t('total'), r.total],
    [t('usage'), el('usage').textContent],
    [t('used'), dims(r.usedW, r.usedH)],
    [t(r.normal && r.turned ? 'restEdges' : 'rest'), dims(r.remW, r.remH)],
    [t('margin'), dims(r.x, r.y)],
    [t('wanted'), job.wanted],
    [t('sheets'), r.sheets],
    [t('actual'), r.actual],
    [t('extra'), r.extra],
  ]
}
on('copy', async () => {
  const text = summary()
    .map((row) => row.join(' — '))
    .join('\n')
  try {
    await navigator.clipboard.writeText(text)
    toast('copied')
  } catch {
    input('fallback').value = text
    openDialog('failed', 'fallback')
    input('fallback').select()
  }
})
/** @param {string} data @param {string} ext @param {string} type */
function download(data, ext, type) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([data], { type }))
  link.download = 'StickerSize-' + job.pw / scale.mm + 'x' + job.ph / scale.mm + 'mm.' + ext
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  dialog.close()
  toast('save')
}
on('svg', () => {
  if (result) download(cutFile(job, result), 'svg', 'image/svg+xml')
})
on('csv', () =>
  download(
    '\uFEFF' +
      summary()
        .map((row) => row.map((v) => '"' + v + '"').join(','))
        .join('\r\n'),
    'csv',
    'text/csv;charset=utf-8',
  ),
)
translate()
syncFields()
render()
