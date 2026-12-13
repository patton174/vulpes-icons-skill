# Icon file format

An icon file is an ES module whose default export is the icon definition. `check.mjs`, `preview.mjs` and
`export.mjs` all read it; `export.mjs` turns it into plain JSON for the runtime.

```js
import { svg, herm, herm2, stagger, turn, H } from 'vulpes-icons/kit'

export default {
  name: 'trash-2',                                  // kebab-case, the prototype's own name
  source: { library: 'lucide', name: 'trash-2' },   // where the drawing comes from (licence!)
  strokeWidth: 1.5,                                 // only when the library's default is not 2 (Heroicons, Iconoir)
  svg: svg([ /* parts */ ]),
  hover: [ /* tracks */ ],
  click: [ /* tracks */ ],
  // optional
  sym: { gear: 60 },     // parts that look identical when turned by this many degrees
  impact: [32],          // click frames where a part deliberately hits something and stops dead
  spin: [12, 30],        // click frames where a part turning around the vertical axis is edge-on
  handoff: true          // the click ends with parts swapped into each other's places (picture still identical)
}
```

The grid is 24 × 24 units, y pointing down. Time is in frames at 60 fps (frame 30 = 0.5 s).

## Derived icons

An icon that is only another direction of an existing one has no parts or tracks of its own:

```json
{ "name": "chevron-up", "source": { "library": "lucide", "name": "chevron-up" }, "derive": { "from": "chevron-down", "rotate": 180 } }
```

`rotate`: degrees clockwise around the centre (90, -90, 180). `mirror`: `"x"` (left ↔ right) or `"y"` (top ↔ bottom),
applied before the rotation. The base icon's drawing and motion are wrapped in `<g transform="…">`; `optical` offsets
are turned with it.

## Parts

`svg(parts)` builds the drawing. A part is one of:

```js
// a group: transforms apply around o (default [12, 12])
{ p: 'lid', o: [3, 6], el: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' }
{ p: 'can', o: [12, 22], el: '<path d="…"/>', kids: [{ p: 'l1', path: 'M10 11L10 17' }] }   // parts nest
{ p: 'ball', o: [12, 3], el: '<circle cx="12" cy="3" r="1.7"/>', hidden: true }            // invisible at rest

// a single path (needed for d morphs and draw); transforms on it use origin 0,0 — wrap it in a group to turn / scale it
{ p: 'head', path: 'M5 12L12 5L19 12' }
{ p: 'check', path: 'M20 6L9 17L4 12', len: true }              // len: can be drawn on / off with draw
{ p: 'trail', path: 'M…', len: true, rest0: true }              // rest0: not drawn at rest (draw 0), appears only in motion
```

- `p` must be unique. Tracks refer to parts by `p`.
- `el` is raw SVG inside the group: copy the prototype's elements (or subpaths, from `fetch.mjs` / `new.mjs` output)
  without changing coordinates. Presentation attributes (stroke, fill, widths) come from the `<svg>`; only filled
  dots keep `fill="currentColor"`.
- Splitting one path into subpaths is free: `M10 5a2 2 0 1 1 4 0` + `M9 17v1a3 3 0 0 0 6 0v-1` draw the same as the
  original path with both. `new.mjs` already did it, with absolute start points.
- A filled shape counts as a dot when it is small; the still-picture check treats a tiny filled circle and a
  zero-length round-capped stroke as the same dot.
- Clip paths (`<clipPath id="x">…</clipPath>` + `clip-path="url(#x)"` on a group) are allowed for things that slide in
  and out of a window (a globe's land). The runtime makes ids unique per instance.

## Tracks

```js
{ p: 'lid', prop: 'rotate', k: [[0, 0], [6, 6], [16, -42], [27, -42, 'in'], [32, 5], [37, -3], [42, 1], [46, 0]], delay: 0 }
```

- `k`: keys `[frame, value, ease?]`. Frames start at 0 and increase. The ease on a key shapes the segment *from that
  key to the next*: `io` (default, slow in and out), `out` (fast start, gentle stop), `in` (gentle start, fast end —
  accelerating into a hit), `lin` (linear; what `herm` uses between per-frame samples).
- `delay`: start this many frames later. During the delay the track holds its first value.
- One track per part and property: two tracks writing the same property of one part fight (the later wins all the
  time, even during its delay). `x` and `y` both write the position — use `move` for both.

| prop | value | rest |
|---|---|---|
| `rotate` | degrees (clockwise) around `o` | 0 |
| `scale` | percent (`120`), or `[sx, sy]` factors (`[1.08, 0.84]` = squash) around `o` | 100 / `[1, 1]` |
| `x`, `y` | units | 0 |
| `move` | `[x, y]` units | `[0, 0]` |
| `opacity` | 0–1 (hidden parts rest at 0) | 1 |
| `draw` | percent of the stroke drawn, from its start (part needs `len`) | 100 (`rest0`: 0) |
| `d` | path data for a `path` part: same commands in the same order, only numbers change | the part's own path |
| `width` | rect width, for a `<rect data-p>` written directly in `el` | its width |

Transforms of a group and its children combine (a child turns inside its parent's movement). Rotation, scale and
position are separate properties, so one part can rotate, scale and move at once.

## Helpers (`vulpes-icons/kit`)

- `svg(parts)`, `part(p)` — build the drawing.
- `herm([[frame, value, velocity], …])` — one key per frame, cubic Hermite between the points: position *and* speed
  are continuous, so nothing stops and restarts. Velocity is units (or degrees, percent) per frame; 0 marks a turning
  point. Spread a long move over the points, e.g. `herm([[0, 0, 0], [9, -28, 0], [16, 60, 22], [34, 372, 0]])`.
  Begin a herm track with an ordinary eased key when the hover moves the same property (`[[0, 0], ...herm([[9, …]])]`)
  so the hand-over can blend in.
- `herm2(points)` — the same for two components (`move`, `scale` as `[sx, sy]`): `[frame, [x, y], [vx, vy]]`.
- `turn([[frame, degrees, degrees per frame], …])` — a turn around the vertical axis (a card flipping), as horizontal
  scale `cos θ`; list the edge-on frames in `spin`.
- `stagger(parts, prop, keys, gap, from?)` — the same keys on several parts, each `gap` frames later.
- `H(x0, y, x1)` — a horizontal line written as `M…L…`, so it can morph into a slanted one.

## What the runtime does with it

The engine (Web Animations, no dependencies) renders the drawing with the library's stroke attributes, plays `hover`
on pointer-enter / keyboard focus of the nearest button / link / menu item / tab, plays `click` on click, never
restarts a playing motion, carries position and velocity when a click interrupts the hover, shrinks the icon slightly
while pressed, and stays still under `prefers-reduced-motion`.
