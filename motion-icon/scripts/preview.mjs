// A self-contained page to look at icons: hover / click at real sizes, light and dark, slow motion, frame strips.
//   node preview.mjs <icon files…> [--out preview.html]
import fs from 'node:fs'
import path from 'node:path'
import { LIB_DIR, loadIcon, prototypeFor } from './_common.mjs'

const args = process.argv.slice(2)
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out')
if (!files.length) {
  console.log('usage: node preview.mjs <icon files…> [--out preview.html]')
  process.exit(1)
}
const icons = []
for (const f of files) {
  const def = await loadIcon(f)
  icons.push({ def, proto: prototypeFor(f, def) })
}
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : files.length === 1 ? files[0].replace(/(\.icon)?\.(mjs|js|json)$/, '') + '.preview.html' : 'preview.html'
const engine = fs.readFileSync(path.join(LIB_DIR, 'vulpes-icons.global.js'), 'utf8')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${icons.map((i) => i.def.name).join(', ')}</title>
<style>
:root{--bg:#fbfaf7;--card:#fff;--ink:#1f1d1a;--muted:#6b655c;--line:rgb(40 30 20/.1);--accent:#b45309;color-scheme:light}
:root.dark{--bg:#141312;--card:#1e1d1b;--ink:#ebe7e0;--muted:#a8a197;--line:rgb(255 250 240/.1);--accent:#f0a64a;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;padding:24px;background:var(--bg);color:var(--ink);font:14px/20px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.bar{display:flex;gap:16px;align-items:center;margin-bottom:20px;color:var(--muted);font-size:12px}button.t{font:inherit;font-size:12px;padding:4px 10px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.icon{background:var(--card);border-radius:14px;box-shadow:0 0 0 1px var(--line);padding:16px 20px;margin-bottom:16px}
.icon h2{margin:0 0 12px;font-size:15px;font-weight:600}.icon h2 small{font-weight:400;color:var(--muted);margin-left:8px}
.sizes{display:flex;gap:12px;align-items:end;flex-wrap:wrap}.cell{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;color:var(--ink);padding:10px 12px;border-radius:10px;cursor:pointer;font:inherit;font-size:11px;color:var(--muted)}
.cell:hover{background:color-mix(in srgb,var(--card) 90%,var(--accent))}.cell svg{color:var(--ink)}
.film{display:flex;flex-wrap:wrap;gap:2px;margin-top:12px}.film span{display:flex;flex-direction:column;align-items:center;font-size:9px;color:var(--muted);width:40px}
.film h3{width:100%;margin:8px 0 2px;font-size:11px;font-weight:500;color:var(--muted)}
</style></head><body>
<div class="bar"><button class="t" id="dark">dark</button><button class="t" id="slow">slow motion: off</button><span>hover a cell for the preview, click it for the story · frame strips every 3 frames (60 fps)</span></div>
<div id="list"></div>
<script>${engine}</script>
<script>
const ICONS = ${JSON.stringify(icons.map((i) => i.def))}
const PROTOS = ${JSON.stringify(icons.map((i) => i.proto))}
const V = VulpesIcons
let speed = 1
// slow motion: scale every animation the engine starts
const orig = Element.prototype.animate
Element.prototype.animate = function (k, o) { const a = orig.call(this, k, o); a.playbackRate = speed; return a }
const list = document.getElementById('list')
ICONS.forEach((def, n) => {
  const box = document.createElement('div'); box.className = 'icon'
  const src = def.source ? def.source.library + ' · ' + def.source.name : ''
  box.innerHTML = '<h2>' + def.name + '<small>' + src + ' · hover ' + V.spanOf(def.hover) + ' f · click ' + V.spanOf(def.click) + ' f</small></h2><div class="sizes">' +
    [16, 20, 24, 32, 48, 96].map((s) => '<button class="cell">' + V.renderIcon(def, { size: s, uid: 'i' + n + 's' + s }) + s + 'px</button>').join('') +
    (PROTOS[n] ? '<span class="cell">' + PROTOS[n].replace('width="24" height="24"', 'width="48" height="48"') + 'prototype</span>' : '') + '</div><div class="film"></div>'
  list.appendChild(box)
  box.querySelectorAll('button.cell').forEach((b) => V.attachIcon(b.querySelector('svg'), def))
  const film = box.querySelector('.film')
  for (const kind of ['hover', 'click']) {
    const h = document.createElement('h3'); h.textContent = kind; film.appendChild(h)
    const end = V.spanOf(def[kind])
    for (let f = 0; f <= end; f += 3) {
      const s = document.createElement('span'); s.innerHTML = V.renderIcon(def, { size: 32, uid: 'f' + n + kind + f }) + f; film.appendChild(s)
      const svg = s.querySelector('svg')
      for (const e of V.planTracks(def[kind])) {
        const el = svg.querySelector('[data-p="' + e.p + '"]'); if (!el) continue
        const a = orig.call(el, e.frames.map((x) => ({ [e.css.replace(/-([a-z])/g, (_, c) => c.toUpperCase())]: x.value, offset: x.offset, easing: x.easing })), { duration: e.duration * V.FRAME_MS, delay: e.delay * V.FRAME_MS, fill: e.fill })
        a.pause(); a.currentTime = Math.min(f, end - 0.01) * V.FRAME_MS
      }
    }
  }
})
document.getElementById('dark').onclick = () => document.documentElement.classList.toggle('dark')
document.getElementById('slow').onclick = (e) => { speed = speed === 1 ? 0.25 : 1; e.target.textContent = 'slow motion: ' + (speed === 1 ? 'off' : '¼') }
</script></body></html>
`
fs.writeFileSync(out, html)
console.log('wrote', out, '— open it in a browser')
