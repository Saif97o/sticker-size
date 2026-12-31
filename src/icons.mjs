const paths = {
  compare: 'M4 4h16v16H4z M12 2v20 M7 8v8 M15 8h2 M15 12h2 M15 16h2',
  corners: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 8h8v8H8Z',
  ruler: 'M3 7h18v10H3zM7 7v5m5-5v3m5-3v5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  tick: 'M5 12l4 4L19 6',
  warn: 'M12 4 2 21h20ZM12 10v4m0 3h.01',
  stack: 'm12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',

  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20',
  moon: 'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  export: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  down: 'm6 9 6 6 6-6',
  settings:
    'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  swap: 'M3 8h17l-4-4m5 12H4l4 4',
  sheet: 'M5 2h10l4 4v16H5zM14 2v6h5',
  sticker: 'M4 4h16v10l-6 6H4zM14 20v-6h6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  show: 'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  close: 'M5 5l14 14M5 19 19 5',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  info: 'M4 4h16v16H4zM8 9h8M8 13h6M8 17h4',
  art: 'M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 5M10 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  cols: 'M3 4h18v16H3zM9 4v16M15 4v16',
  rows: 'M4 3h16v18H4zM4 9h16M4 15h16',
  check: 'm4 12 5 5 11-11',
}
export function icon(key) {
  if (!paths[key]) throw Error(key)
  return (
    '<svg class="icon ' +
    key +
    '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[key] +
    '"/></svg>'
  )
}
