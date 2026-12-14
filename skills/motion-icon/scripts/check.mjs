// Check a motion icon against the quality bar (no browser needed: the same numbers Chrome would give, within 0.01 units).
//   node check.mjs <name.icon.mjs | name.json> [--prototype file.svg] [--quick] [--json]
// Exit code 0 = PASS.
import fs from 'node:fs'
import { loadIcon, prototypeFor } from './_common.mjs'
import { checkIcon, formatReport, QUALITY } from './lib/vulpes-icons.mjs'

const args = process.argv.slice(2)
const file = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--prototype')
if (!file) {
  console.log('usage: node check.mjs <name.icon.mjs | name.json> [--prototype file.svg] [--quick] [--json]')
  process.exit(1)
}
const def = await loadIcon(file)
const protoFile = args.includes('--prototype') ? args[args.indexOf('--prototype') + 1] : null
const proto = protoFile ? fs.readFileSync(protoFile, 'utf8') : prototypeFor(file, def)
const r = checkIcon(def, { prototype: proto ?? undefined, quick: args.includes('--quick') })
if (args.includes('--json')) {
  console.log(JSON.stringify({ ok: r.ok, hover: { frames: r.hover.frames, peak: r.hover.peak, at: r.hover.at, steps: r.hover.steps }, click: { frames: r.click.frames, peak: r.click.peak, at: r.click.at, steps: r.click.steps }, still: r.still, end: r.end, problems: r.problems }))
  process.exit(r.ok ? 0 : 1)
}
console.log(formatReport(r))
if (!proto) console.log('  ! no prototype found next to the icon: the still picture was not compared (fetch it: node fetch.mjs <library>:<name>)')
// speed per frame as a sparkline: where the motion is fast, where it rests, where it jerks
const BARS = '▁▂▃▄▅▆▇█'
const spark = (st) => st.map((v) => (v <= 0.005 ? '·' : BARS[Math.min(7, Math.floor((v / Math.max(...st, 0.01)) * 7.99))])).join('')
console.log(`  hover speed  ${spark(r.hover.steps)}  (max ${Math.max(...r.hover.steps)} units/frame)`)
console.log(`  click speed  ${spark(r.click.steps)}  (max ${Math.max(...r.click.steps)} units/frame)`)
// how to fix what failed
const HINTS = [
  [/lasts \d+ frames/, 'Too short: hover 20–28 frames, click 40–60. Add a settle (overshoot, then rest) rather than slowing everything down.'],
  [/hover: moves at most/, `Hover too small: some visible point must travel ≥ ${QUALITY.hover.minPeak} units. Lean / lift / turn the part that leads the click, further.`],
  [/click: moves at most/, `Click too small: ≥ ${QUALITY.click.minPeak} units. Make the main action travel (fly out and come back, drop in, swing open), not just pulse.`],
  [/hard start/, 'Hard start: a part leaps from rest. Start slower — ease "io"/"in" on the first key, or herm([[0, 0, 0], …]) with a 7–18 frame run-up so the 2nd frame moves < 1.2 units.'],
  [/hard stop/, 'Hard stop: a part brakes from fast to still in one frame. Decelerate over a few frames (ease "out"/"io", or herm with velocity 0 at the stop). If it is a deliberate collision, list the frame in impact: [n].'],
  [/hand-over/, 'Hand-over jerk (click during hover): the hover must be a small version of the click’s opening move, in the same direction, on the same parts. No orbiting satellites or rewinds in the hover.'],
  [/still picture differs/, 'The rest drawing must equal the prototype: only split paths into parts; keep every coordinate. Extra parts must be hidden at rest (hidden: true, or rest0: true for strokes).'],
  [/click ends/, 'The click must end on the rest drawing: every track’s last value = rest (or a symmetric angle listed in sym, or handoff: true if parts swap places).'],
  [/frame 0 must be the rest value|last frame must be the rest value/, 'Tracks start and end at rest: rotate 0, scale 100 (or [1, 1]), x / y 0, move [0, 0], opacity 1 (0 for hidden parts), draw 100 (0 for rest0), d = the part’s own path.'],
  [/already animates/, 'Two tracks write the same property of one part; the later wins even during its delay. Merge them into one track (x + y → move).'],
  [/different commands/, 'A d track must keep the exact command sequence of the part’s path (same letters, same count); only the numbers change.']
]
const said = new Set()
for (const p of r.problems) for (const [re, h] of HINTS) if (re.test(p) && !said.has(h)) (said.add(h), console.log('  → ' + h))
process.exit(r.ok ? 0 : 1)
