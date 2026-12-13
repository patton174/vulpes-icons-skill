// Breaks a normalised prototype into candidate parts: every element, every subpath of a path (start made absolute, the rest kept verbatim).
import { parsePath, absolutize, walkPath, parseSvg, nodes } from './lib/vulpes-icons.mjs'

const r2 = (v) => Math.round(v * 100) / 100
function bbox(d) {
  const w = walkPath(d)
  const xs = w.pts.map((p) => p[0])
  const ys = w.pts.map((p) => p[1])
  return [r2(Math.min(...xs)), r2(Math.min(...ys)), r2(Math.max(...xs)), r2(Math.max(...ys))]
}
const segStr = (s) => s.c + s.v.join(' ')
/** [{ tag, markup, d, bbox, centre }] — one entry per element or subpath, in drawing order */
export function outline(inner) {
  const out = []
  for (const n of nodes(parseSvg(inner))) {
    if (n.inClip || n.tag === 'g' || n.tag === 'title') continue
    const attrs = Object.entries(n.a).map(([k, v]) => ` ${k}="${v}"`).join('')
    if (n.tag === 'path') {
      const segs = parsePath(n.a.d)
      const abs = parsePath(absolutize(n.a.d))
      let start = 0
      for (let i = 1; i <= segs.length; i++) {
        if (i < segs.length && segs[i].c.toLowerCase() !== 'm') continue
        const first = abs[start]
        const d = `M${first.v[0]} ${first.v[1]}` + segs.slice(start + 1, i).map(segStr).join('')
        const extra = Object.entries(n.a).filter(([k]) => k !== 'd').map(([k, v]) => ` ${k}="${v}"`).join('')
        const b = bbox(d)
        out.push({ tag: 'path', d, markup: `<path d="${d}"${extra}/>`, bbox: b, centre: [r2((b[0] + b[2]) / 2), r2((b[1] + b[3]) / 2)] })
        start = i
      }
      continue
    }
    const d = n.tag === 'circle' ? `M${+n.a.cx + +n.a.r} ${n.a.cy}A${n.a.r} ${n.a.r} 0 0 1 ${+n.a.cx - +n.a.r} ${n.a.cy}A${n.a.r} ${n.a.r} 0 0 1 ${+n.a.cx + +n.a.r} ${n.a.cy}` : null
    const b = d ? bbox(d) : n.tag === 'rect' ? [+n.a.x || 0, +n.a.y || 0, (+n.a.x || 0) + +n.a.width, (+n.a.y || 0) + +n.a.height] : n.tag === 'line' ? [Math.min(n.a.x1, n.a.x2), Math.min(n.a.y1, n.a.y2), Math.max(n.a.x1, n.a.x2), Math.max(n.a.y1, n.a.y2)].map(Number) : [0, 0, 24, 24]
    out.push({ tag: n.tag, markup: `<${n.tag}${attrs}/>`, bbox: b, centre: [r2((b[0] + b[2]) / 2), r2((b[1] + b[3]) / 2)] })
  }
  return out
}
