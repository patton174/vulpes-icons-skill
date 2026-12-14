// Rebuilds the copy of vulpes-icons the skill carries (skills/motion-icon/scripts/lib) from a vulpes-icons checkout.
// Usage: node tools/sync-lib.mjs [path to vulpes-icons]   (default: ../vulpes-icons)
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
const ROOT = path.resolve(import.meta.dirname, '..')
const LIB = path.resolve(process.argv[2] ?? path.join(ROOT, '../vulpes-icons'))
const OUT = path.join(ROOT, 'skills/motion-icon/scripts/lib')
execFileSync(process.execPath, [path.join(LIB, 'scripts/build.mjs')], { stdio: 'inherit' })
const dist = path.join(LIB, 'packages/core/dist')
const entry = path.join(dist, '.skill-entry.js')
// authoring helpers + checks + renderer in one ES module for the Node scripts
fs.writeFileSync(entry, ["export * from './kit.js'", "export * from './qa.js'", "export { renderIcon, iconBody, svgAttrs } from './render.js'", "export { planTracks, spanOf, FRAME_MS } from './plan.js'", "export { parsePath, absolutize, walkPath } from './path.js'", "export { parseSvg, nodes } from './sim.js'"].join('\n') + '\n')
fs.mkdirSync(OUT, { recursive: true })
execFileSync(path.join(LIB, 'node_modules/.bin/esbuild'), [entry, '--bundle', '--format=esm', '--platform=neutral', '--target=es2022', '--outfile=' + path.join(OUT, 'vulpes-icons.mjs'), '--log-level=warning'], { stdio: 'inherit' })
fs.rmSync(entry)
// the browser engine for preview pages (no icon data: the page brings its own icons)
const pentry = path.join(dist, '.preview-entry.js')
fs.writeFileSync(pentry, "export { renderIcon, iconBody } from './render.js'\nexport { attachIcon, playIcon } from './engine.js'\nexport { planTracks, spanOf, FRAME_MS } from './plan.js'\n")
execFileSync(path.join(LIB, 'node_modules/.bin/esbuild'), [pentry, '--bundle', '--minify', '--format=iife', '--global-name=VulpesIcons', '--target=es2020', '--outfile=' + path.join(OUT, 'vulpes-icons.global.js'), '--log-level=warning'], { stdio: 'inherit' })
fs.rmSync(pentry)
const ver = JSON.parse(fs.readFileSync(path.join(LIB, 'packages/core/package.json'), 'utf8')).version
fs.writeFileSync(path.join(OUT, 'VERSION'), ver + '\n')
// the library is MIT on its own (no Commons Clause): its licence travels with the copy
fs.copyFileSync(path.join(LIB, 'LICENSE'), path.join(OUT, 'LICENSE'))
console.log('synced vulpes-icons', ver, '→', path.relative(ROOT, OUT))
