import { build } from 'esbuild'
import { readFile, writeFile, copyFile } from 'node:fs/promises'
import { words } from './src/words.js'
import { icon } from './src/icons.mjs'

for (const [font, subset] of [
  ['manrope', 'latin'],
  ['vazirmatn', 'arabic'],
]) {
  const path = 'node_modules/@fontsource-variable/' + font
  await copyFile(
    path + '/files/' + font + '-' + subset + '-wght-normal.woff2',
    'media/' + font + '.woff2',
  )
  await copyFile(path + '/LICENSE', 'media/' + font + '-LICENSE.txt')
}
await build({
  entryPoints: ['src/app.js', 'src/style.css'],
  outdir: 'media',
  bundle: true,
  minify: true,
  target: 'es2020',
  external: ['*.woff2'],
})
const word = (k) => '<span data-word="' + k + '">' + words[k][0] + '</span>'
const tool = (id, k, i, cls = '') =>
  '<button type="button" id="' +
  id +
  '" class="tool ' +
  cls +
  '" data-name="' +
  k +
  '" aria-label="' +
  words[k][0] +
  '">' +
  icon(i) +
  '</button>'
const field = (id, k) =>
  '<label for="' +
  id +
  '">' +
  word(k) +
  (id === 'wanted' ? ' <small>' + word('optional') + '</small>' : '') +
  '<span class="control"><input id="' +
  id +
  '" data-label="' +
  id +
  '" aria-label="' +
  words[id][0] +
  '" dir="ltr" inputmode="' +
  (id === 'wanted' ? 'numeric' : 'decimal') +
  '" autocomplete="off" maxlength="20" />' +
  (id === 'wanted' ? '' : '<bdi class="unit">mm</bdi>') +
  '</span></label>'
const pair = (a, b, k) =>
  '<div class="pair">' + field(a, 'width') + tool(k, k, 'swap') + field(b, 'height') + '</div>'
const stat = (key, i) =>
  '<div class="stat"><div class="stat-icon">' +
  icon(i) +
  '</div><div><strong id="' +
  key +
  '" dir="ltr">–</strong>' +
  word(key) +
  '</div></div>'
const datum = (k) => '<div>' + word(k) + '<bdi id="' + k + '">–</bdi></div>'
const html = await readFile('src/page.html', 'utf8')
await writeFile(
  'index.html',
  html.replace(/\{(\w+):([\w,]+)\}/g, (_, fn, args) =>
    ({ word, tool, pair, stat, datum, icon, field })[fn](...args.split(',')),
  ),
)
for (const old of ['cccc.html', 'حاسبة_توزيع_الستيكرات_معدلة.html']) {
  await writeFile(
    old,
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>Sticker Size</title><meta http-equiv="refresh" content="0;url=./index.html"><a href="./index.html">حاسبة توزيع الملصقات · Sticker Size</a></html>\n',
  )
}
