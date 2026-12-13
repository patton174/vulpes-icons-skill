// Start a new motion icon from a prototype: writes <name>.prototype.svg and <name>.icon.mjs (one part per piece).
//   node new.mjs <library>:<name> [--out <dir>] [--force]
import fs from 'node:fs'
import path from 'node:path'
import { LIBRARIES, fetchPrototype, normalise, parseRef, wrapSvg } from './_common.mjs'
import { outline } from './_outline.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
if (!args[0] || args[0].startsWith('--')) {
  console.log('usage: node new.mjs <library>:<name> [--out dir] [--force]')
  process.exit(1)
}
const { library } = parseRef(args[0])
const L = LIBRARIES[library]
const got = await fetchPrototype(library, parseRef(args[0]).name)
const name = got.canonical
const { inner, filled } = normalise(got.body)
const dir = opt('--out') ?? '.'
const iconFile = path.join(dir, name + '.icon.mjs')
if (fs.existsSync(iconFile) && !args.includes('--force')) {
  console.log(`${iconFile} already exists (use --force to overwrite)`)
  process.exit(1)
}
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(path.join(dir, name + '.prototype.svg'), wrapSvg(inner, L.strokeWidth))
const pieces = outline(inner)
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
const parts = pieces.map((p, i) => `    { p: 'p${i + 1}', o: [${p.centre}], el: ${q(p.markup)} }, // ${p.bbox.slice(0, 2)} → ${p.bbox.slice(2)}`).join('\n')
fs.writeFileSync(
  iconFile,
  `// ${name}: animated from ${L.title} "${name}" (${L.license}). Made with the motion-icon skill.
// The rest picture must stay exactly the prototype: split it into parts, never move a point at rest.
import { svg, herm, herm2, stagger, turn, H } from 'vulpes-icons/kit'

export default {
  name: '${name}',
  source: { library: '${library}', name: '${name}' },${L.strokeWidth !== 2 ? `\n  strokeWidth: ${L.strokeWidth},` : ''}
  // Parts: rename them, merge pieces that move together into one group (el: '<path …/><path …/>' or kids: [...]),
  // set o to the point a part turns / scales around. Strokes that get drawn on need { p, path, len: true }.
  svg: svg([
${parts}
  ]),
  // Hover (20–28 frames, peak ≥ 2.5 units): a small preview of the click's opening move. Never against its direction.
  hover: [],
  // Click (40–60 frames, peak ≥ 5 units): a story that shows what the button does — anticipation → action → overshoot → settle.
  click: []
}
`
)
console.log(`${L.title} "${name}" → ${iconFile} (+ ${name}.prototype.svg), ${pieces.length} pieces${filled.length ? '\n! filled shapes kept: ' + filled.join(' ') : ''}`)
console.log('next: design the story, write hover / click, then: node check.mjs ' + iconFile)
