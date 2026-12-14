// Find and fetch a prototype icon.
//   node fetch.mjs --search <words> [--library lucide,tabler]   list matching icons in the supported libraries
//   node fetch.mjs <library>:<name> [--save <dir>]              print the normalised SVG and its pieces (--save also writes <dir>/<name>.prototype.svg)
import fs from 'node:fs'
import path from 'node:path'
import { LIBRARIES, fetchPrototype, normalise, parseRef, search, wrapSvg } from './_common.mjs'
import { outline } from './_outline.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
if (args[0] === '--search') {
  const q = args.slice(1).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--library').join(' ')
  const libs = opt('--library')?.split(',') ?? Object.keys(LIBRARIES)
  const hits = await search(q, libs)
  if (!hits.length) console.log('no matches')
  for (const lib of libs) {
    const names = hits.filter((h) => h.library === lib).map((h) => h.name)
    if (names.length) console.log(`${lib}: ${names.join(' ')}`)
  }
  process.exit(0)
}
if (!args[0] || args[0].startsWith('--')) {
  console.log('usage: node fetch.mjs <library>:<name> [--save dir] | --search <words> [--library a,b]\nlibraries: ' + Object.keys(LIBRARIES).join(', '))
  process.exit(1)
}
const { library, name } = parseRef(args[0])
const L = LIBRARIES[library]
const got = await fetchPrototype(library, name)
const { inner, filled } = normalise(got.body)
console.log(`${L.title} "${got.canonical}" (${L.license}, stroke ${L.strokeWidth}, from ${got.via})${got.canonical !== name ? `  [${name} is an alias]` : ''}`)
console.log(wrapSvg(inner, L.strokeWidth).trim())
if (args.includes('--save')) {
  const file = path.join(opt('--save') ?? '.', got.canonical + '.prototype.svg')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, wrapSvg(inner, L.strokeWidth))
  console.log('saved', file)
}
if (filled.length) console.log(`! filled shapes (kept as they are; a line icon library usually has none): ${filled.join(' ')}`)
console.log('pieces (bbox x0,y0 → x1,y1; centre):')
for (const [i, p] of outline(inner).entries()) console.log(`  ${String(i + 1).padStart(2)}. ${p.markup}   ${p.bbox.slice(0, 2)} → ${p.bbox.slice(2)}; centre ${p.centre}`)
