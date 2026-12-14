// Turn an icon file into a plain definition (JSON) and print how to use it.
//   node export.mjs <name.icon.mjs> [--out dir]
import fs from 'node:fs'
import path from 'node:path'
import { loadIcon, prototypeFor } from './_common.mjs'
import { checkIcon } from './lib/vulpes-icons.mjs'

const args = process.argv.slice(2)
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--out')
if (!file) {
  console.log('usage: node export.mjs <name.icon.mjs> [--out dir]')
  process.exit(1)
}
const def = await loadIcon(file)
const r = checkIcon(def, { prototype: prototypeFor(file, def) ?? undefined })
if (!r.ok) console.log(`! ${def.name} does not pass the checks yet (node check.mjs ${file}) — exporting anyway\n`)
const dir = args.includes('--out') ? args[args.indexOf('--out') + 1] : path.dirname(file)
const out = path.join(dir, def.name + '.json')
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(out, JSON.stringify(def) + '\n')
const lib = def.source?.library ?? 'lucide'
console.log(`wrote ${out}

Use it (npm i vulpes-icons, or vulpes-icons-react / vulpes-icons-vue):
  React   import { MotionIcon } from 'vulpes-icons-react'; import icon from './${def.name}.json'
          <button><MotionIcon icon={icon} size={20} /> …</button>
  Vue     import { MotionIcon } from 'vulpes-icons-vue'  →  <MotionIcon :icon="icon" :size="20" />
  Plain   import { renderIcon, attachIcon } from 'vulpes-icons'
          button.insertAdjacentHTML('afterbegin', renderIcon(icon)); attachIcon(button.querySelector('svg'), icon)

Contribute it to the vulpes-icons library, credited to you and your agent (opens a pull request with the GitHub CLI):
  node contribute.mjs ${path.basename(file)} --agent "<agent name>" --story "<one sentence>"`)
