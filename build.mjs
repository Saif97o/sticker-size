import { build } from 'esbuild'
import { readFile, writeFile, copyFile } from 'node:fs/promises'
import { words } from './src/words.js'
import { icon } from './src/icons.mjs'

const latin = 'node_modules/@fontsource-variable/manrope'
const arabic = 'node_modules/@fontsource/ibm-plex-sans-arabic'
await copyFile(latin + '/files/manrope-latin-wght-normal.woff2', 'media/manrope.woff2')
await copyFile(latin + '/LICENSE', 'media/manrope-LICENSE.txt')
for (const weight of [400, 600, 700]) {
  await copyFile(
    arabic + '/files/ibm-plex-sans-arabic-arabic-' + weight + '-normal.woff2',
    'media/plex-' + weight + '.woff2',
  )
}
await copyFile(arabic + '/LICENSE', 'media/plex-LICENSE.txt')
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
const datum = (k) => '<div>' + word(k) + '<bdi id="' + k + '">–</bdi></div>'
const html = await readFile('src/page.html', 'utf8')
await writeFile(
  'index.html',
  html.replace(/\{(\w+):([\w,]+)\}/g, (_, fn, args) =>
    ({ word, tool, pair, datum, icon, field })[fn](...args.split(',')),
  ),
)
for (const old of ['cccc.html', 'حاسبة_توزيع_الستيكرات_معدلة.html']) {
  await writeFile(
    old,
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>Sticker Size</title><meta http-equiv="refresh" content="0;url=./index.html"><a href="./index.html">حاسبة توزيع الملصقات · Sticker Size</a></html>\n',
  )
}
