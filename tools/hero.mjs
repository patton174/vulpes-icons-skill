// The README banner: a terminal where someone asks their agent for an animated bell and the skill reports back, and
// the bell itself acting out its click once the check has passed. One SVG per language and theme, no script: CSS
// keyframes and SMIL, so it plays inside an <img> on GitHub.
// Usage: node tools/hero.mjs [path to vulpes-icons]   (default: ../vulpes-icons; writes docs/images/: hero-*.svg, logo-*.svg,
// badge-*.svg, light and dark; run `node scripts/motion-svg.mjs --readme` there first, and run this again after a release)
import fs from 'node:fs'
import path from 'node:path'
const ROOT = path.resolve(import.meta.dirname, '..')
const LIB = path.resolve(process.argv[2] ?? path.join(ROOT, '../vulpes-icons'))
const { loop, iconSvg, FONT, badge, logoMark, LOGO_THEMES } = await import(path.join(LIB, 'scripts/motion-svg.mjs'))
const { loadIconsOnly } = await import(path.join(LIB, 'scripts/load.mjs'))
const bell = JSON.parse(fs.readFileSync(path.join(LIB, 'icons/tabler/bell.json'), 'utf8'))

const FPS = 60
const TOTAL = 600 // a 10-second loop
const DUR = `${TOTAL / FPS}s`
const MONO = "font-family=\"ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace\""
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const kt = (f) => +(f / TOTAL).toFixed(5)

const COPY = {
  en: {
    prompt: 'animate tabler:bell, it is the notifications button',
    rows: [
      ['fetch', 'tabler:bell → bell + clapper, turning at the top knob'],
      ['story', 'tips back, swings in shrinking arcs, the clapper lags'],
      ['check', ['PASS', '  hover 25 f · click 47 f · still = original']],
      ['', '→ bell.icon.mjs · bell.json · bell.preview.html']
    ],
    caption: 'tabler:bell · click'
  },
  zh: {
    prompt: '把 Tabler 的铃铛做成动态的：这是通知按钮',
    rows: [
      ['取图', 'tabler:bell → 铃身 + 铃舌，绕顶上的钮转'],
      ['故事', '往后一仰，左右摆、越摆越小，铃舌慢半拍'],
      ['检查', ['通过', '  悬停 25 帧 · 点击 47 帧 · 静止 = 原图']],
      ['', '→ bell.icon.mjs · bell.json · bell.preview.html']
    ],
    caption: 'tabler:bell · 点击'
  }
}
const THEMES = {
  light: { term: '#18181b', termLine: '#27272a', ink: '#18181b', muted: '#71717a' },
  dark: { term: '#111113', termLine: '#2e2e33', ink: '#fafafa', muted: '#a1a1aa' }
}

// visible from frame `from` until the fade at the end of the loop
const showFrom = (from) => `<animate attributeName="opacity" dur="${DUR}" repeatCount="indefinite" calcMode="linear" keyTimes="0;${kt(from)};${kt(from + 8)};${kt(540)};${kt(560)};1" values="0;0;1;1;0;0"/>`

function hero(lang, theme) {
  const c = COPY[lang]
  const t = THEMES[theme]
  // the prompt types itself, two frames a character
  const chars = [...c.prompt]
  const typed = chars.map((ch, i) => `<tspan opacity="0">${esc(ch)}${showFrom(14 + i * 2).replace('calcMode="linear"', 'calcMode="discrete"').replace(`;${kt(14 + i * 2 + 8)};`, `;${kt(14 + i * 2 + 1)};`)}</tspan>`).join('')
  const doneTyping = 14 + chars.length * 2
  const lines = c.rows.map(([k, v], i) => {
    const y = 128 + i * 30
    const from = doneTyping + 26 + i * 22
    const val = Array.isArray(v) ? `<tspan fill="#4ade80" font-weight="700">${esc(v[0])}</tspan><tspan fill="#d4d4d8">${esc(v[1])}</tspan>` : esc(v)
    return `<g opacity="0">${showFrom(from)}${k ? `<text x="28" y="${y}" font-size="13" fill="#71717a" ${MONO}>${esc(k)}</text>` : ''}<text x="${k ? 92 : 28}" y="${y}" font-size="13" fill="${k ? '#d4d4d8' : '#a1a1aa'}" ${MONO}>${val}</text></g>`
  })
  // the bell plays right after the files are written
  const start = doneTyping + 26 + 3 * 22 + 14
  const b = loop(bell, 'click', { uid: 'b', lead: start, total: TOTAL })
  // gold while it rings, like everything that plays in these READMEs
  const gold = LOGO_THEMES[theme].gold
  const span = b.span
  b.css += `@keyframes bl{0%,${kt(start - 6) * 100}%{color:${t.ink}}${kt(start + 4) * 100}%,${kt(start + span) * 100}%{color:${gold}}${kt(start + span + 30) * 100}%,100%{color:${t.ink}}}.b{color:${t.ink};animation:bl ${DUR} linear infinite}`
  const W = 880
  const H = 300
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>${b.css}</style>` +
    `<rect x="0.5" y="20.5" width="539" height="259" rx="14" fill="${t.term}" stroke="${t.termLine}"/>` +
    [24, 42, 60].map((x) => `<circle cx="${x}" cy="44" r="5" fill="#3f3f46"/>`).join('') +
    `<line x1="0.5" y1="66.5" x2="539.5" y2="66.5" stroke="${t.termLine}"/>` +
    `<text x="28" y="98" font-size="13.5" fill="#fafafa" ${MONO}><tspan fill="#f59e0b">❯ </tspan>${typed}</text>` +
    lines.join('') +
    // back at the prompt, the cursor blinking, once the files are written
    `<g opacity="0">${showFrom(start)}<text x="28" y="252" font-size="13.5" fill="#f59e0b" ${MONO}>❯</text><rect x="46" y="240" width="8" height="15" fill="#a1a1aa"><animate attributeName="opacity" dur="1.1s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;0.5" values="1;0"/></rect></g>` +
    iconSvg({ x: 652, y: 64, size: 120, cls: 'b', stroke: 'currentColor', strokeWidth: 1, body: b.body }) +
    `<text x="712" y="236" text-anchor="middle" font-size="13" fill="${t.muted}" ${FONT}>${esc(c.caption)}</text>` +
    '</svg>\n'
  )
}

const dir = path.join(ROOT, 'docs/images')
fs.mkdirSync(dir, { recursive: true })
for (const lang of Object.keys(COPY)) for (const theme of Object.keys(THEMES)) fs.writeFileSync(path.join(dir, `hero-${lang}-${theme}.svg`), hero(lang, theme))
// the library's logo with this skill's name in the middle, and the badges in the same gold (the version is this
// package's: run again after a release)
const lucide = loadIconsOnly().lucide
const byName = (n) => lucide.find((d) => d.name === n) ?? (() => { throw new Error(`no lucide/${n}`) })()
for (const theme of ['light', 'dark']) fs.writeFileSync(path.join(dir, `logo-${theme}.svg`), logoMark(byName, { theme, title: 'motion', label: 'ICON' }))
const version = 'v' + JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version
const BADGES = { npm: ['vulpes-icons-skill', version], agents: ['works in', '70+ agents'], licence: ['licence', 'MIT + Commons Clause'] }
Object.entries(BADGES).forEach(([k, [label, value]], n) => { for (const theme of ['light', 'dark']) fs.writeFileSync(path.join(dir, `badge-${k}-${theme}.svg`), badge(label, value, n, theme)) })
console.log(`hero → docs/images/hero-{en,zh}-{light,dark}.svg, logo-{light,dark}.svg, badges (${version})`)
