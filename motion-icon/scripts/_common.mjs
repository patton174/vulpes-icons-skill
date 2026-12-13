// Shared by the skill's scripts: prototype libraries, fetching and normalising a prototype, loading an icon file.
import fs from 'node:fs'
import path from 'node:path'
import { register } from 'node:module'
import { pathToFileURL } from 'node:url'

export const LIB_DIR = path.join(import.meta.dirname, 'lib')
export const LIBRARIES = {
  lucide: { title: 'Lucide', license: 'ISC', strokeWidth: 2, iconify: 'lucide', raw: (n) => `lucide-static/icons/${n}.svg` },
  tabler: { title: 'Tabler Icons', license: 'MIT', strokeWidth: 2, iconify: 'tabler', raw: (n) => `@tabler/icons/icons/outline/${n}.svg` },
  heroicons: { title: 'Heroicons (24 outline)', license: 'MIT', strokeWidth: 1.5, iconify: 'heroicons', raw: (n) => `heroicons/24/outline/${n}.svg`, skip: /-(?:solid|20-solid|16-solid)$/ },
  iconoir: { title: 'Iconoir', license: 'MIT', strokeWidth: 1.5, iconify: 'iconoir', raw: (n) => `iconoir/icons/regular/${n}.svg`, skip: /-solid$/ },
  feather: { title: 'Feather', license: 'MIT', strokeWidth: 2, iconify: 'feather', raw: (n) => `feather-icons/dist/icons/${n}.svg` }
}
export function parseRef(ref) {
  const m = /^([a-z]+)[:/]([a-z0-9][a-z0-9-]*)$/.exec(ref ?? '')
  if (!m || !LIBRARIES[m[1]]) throw new Error(`expected <library>:<name>, library one of ${Object.keys(LIBRARIES).join(', ')} (got "${ref}")`)
  return { library: m[1], name: m[2] }
}

async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r
}
/**
 * The prototype's SVG markup (inner elements only): the library's own published file (npm, via jsDelivr) so the
 * coordinates are exactly upstream's; Iconify's copy (re-optimised paths, same shapes) only as a fallback.
 */
export async function fetchPrototype(library, name) {
  const L = LIBRARIES[library]
  try {
    const svg = await (await get(`https://cdn.jsdelivr.net/npm/${L.raw(name)}`)).text()
    const vb = /viewBox="([^"]+)"/.exec(svg)?.[1]
    if (vb && vb.trim().split(/[\s,]+/).map(Number).join(' ') !== '0 0 24 24') throw new Error(`${library}:${name} has viewBox ${vb}, not a 24-grid icon`)
    return { body: svg.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''), via: 'npm', canonical: name }
  } catch (e) {
    if (/not a 24-grid/.test(e.message)) throw e
  }
  try {
    const data = await (await get(`https://api.iconify.design/${L.iconify}.json?icons=${name}`)).json()
    let ic = data.icons?.[name]
    const alias = data.aliases?.[name]
    if (!ic && alias) ic = data.icons?.[alias.parent]
    const w = ic?.width ?? data.width ?? 16
    const h = ic?.height ?? data.height ?? 16
    if (ic && (w !== 24 || h !== 24)) throw new Error(`${library}:${name} is ${w}×${h}, not a 24-grid icon`)
    if (ic) return { body: ic.body, via: 'iconify', canonical: alias ? alias.parent : name }
  } catch (e) {
    if (/not a 24-grid/.test(e.message)) throw e
  }
  throw new Error(`no icon "${name}" in ${L.title} (try: node fetch.mjs --search ${name.split('-')[0]})`)
}
/** Search Iconify for icons in the supported libraries. */
export async function search(query, libs = Object.keys(LIBRARIES)) {
  const prefixes = libs.map((l) => LIBRARIES[l].iconify).join(',')
  const data = await (await get(`https://api.iconify.design/search?query=${encodeURIComponent(query)}&prefixes=${prefixes}&limit=200`)).json()
  const back = Object.fromEntries(Object.entries(LIBRARIES).map(([k, v]) => [v.iconify, k]))
  return (data.icons ?? []).map((s) => s.split(':')).map(([p, n]) => ({ library: back[p], name: n })).filter((x) => x.library && !LIBRARIES[x.library].skip?.test(x.name))
}

// attributes the <svg> sets for every icon; a filled dot keeps its fill="currentColor" / stroke="none"
const PRESENTATION = /\s(?:fill="none"|stroke="currentColor"|stroke-width="[^"]*"|stroke-linecap="[^"]*"|stroke-linejoin="[^"]*"|color="[^"]*")/g
/**
 * One normalised prototype: inner elements without presentation attributes (the icon sets them on <svg>),
 * groups unwrapped, Tabler's invisible background square dropped. Filled shapes are reported, not hidden.
 */
export function normalise(body) {
  const filled = []
  let s = body.replace(/<path[^>]*stroke="none"[^>]*d="M0 0h24v24H0z"[^>]*\/>/g, '').replace(/<path[^>]*d="M0 0h24v24H0z"[^>]*stroke="none"[^>]*\/>/g, '')
  for (const m of s.matchAll(/<(\w+)([^>]*)\/?>/g)) {
    const fill = /\sfill="([^"]*)"/.exec(m[2])?.[1]
    const stroke = /\sstroke="([^"]*)"/.exec(m[2])?.[1]
    if (fill && fill !== 'none' && (stroke === 'none' || m[1] !== 'g')) filled.push(m[0])
  }
  s = s.replace(/<\/?g\b[^>]*>/g, '').replace(PRESENTATION, '').replace(/\s+\/>/g, '/>').replace(/>\s+</g, '><').trim()
  return { inner: s, filled }
}
export const wrapSvg = (inner, strokeWidth) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>\n`

/** Lets icon files `import … from 'vulpes-icons/kit'` without installing anything (falls back to the copy in lib/). */
let hooked = false
export function hookKit() {
  if (hooked) return
  hooked = true
  const target = pathToFileURL(path.join(LIB_DIR, 'vulpes-icons.mjs')).href
  const code = `export async function resolve(s, c, next) { if (s === 'vulpes-icons' || s.startsWith('vulpes-icons/')) { try { return await next(s, c) } catch { return { url: ${JSON.stringify(target)}, shortCircuit: true } } } return next(s, c) }`
  register('data:text/javascript,' + encodeURIComponent(code))
}
/** Loads an icon definition from a .icon.mjs / .mjs / .js (default export) or .json file. */
export async function loadIcon(file) {
  const abs = path.resolve(file)
  if (abs.endsWith('.json')) return JSON.parse(fs.readFileSync(abs, 'utf8'))
  hookKit()
  const mod = await import(pathToFileURL(abs).href + '?t=' + fs.statSync(abs).mtimeMs)
  const def = mod.default ?? mod.icon
  if (!def) throw new Error(`${file} has no default export`)
  return def
}
/** The prototype next to an icon file (<name>.prototype.svg), if there is one. */
export function prototypeFor(file, def) {
  const dir = path.dirname(path.resolve(file))
  for (const f of [path.join(dir, def.name + '.prototype.svg'), path.join(dir, 'prototypes', (def.source?.library ?? '') + '-' + def.name + '.svg')]) if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8')
  return null
}
