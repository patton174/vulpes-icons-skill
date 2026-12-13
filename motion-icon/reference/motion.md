# Motion recipes

Numbers are starting points that passed the quality bar in real icons; tune them with `check.mjs` and the preview.

## Shape of a click (40–60 frames)

```
frames   0 ──── 6–9 ───────── 15–25 ───── 28–40 ──── 40–55
         rest   wind-up       main action  overshoot  settle (1–2 smaller rebounds) → rest
                (opposite,    (the story:  (past rest
                 small)        big move)    a little)
```

The lead part carries the story; one or two others react a few frames later. Typical peaks: 6–15 units.

## Shape of a hover (20–28 frames)

The first 8–9 frames of the click's opening, smaller (3–5 units), then back with one overshoot. Same parts, same
direction. If the click winds up first, the hover may skip the wind-up and go straight in the action's direction —
it must not go against it.

## Recipes

**Lift / hop** (send, upload, arrow-up): `y` up with `out`, overshoot below rest, settle.
`[[0, 0, 'out'], [8, -3.2], [15, 0.8], [20, 0]]`

**Fly out and come back** (send, share): accelerate out past the edge while fading (`opacity` → 0 over ~5 frames),
jump to the opposite side in one frame while invisible, ease back in with an overshoot. The jump is invisible, so it
is not a hard stop.

**Swing on a hinge** (lid, door, flag): put `o` on the hinge. Wind-up a few degrees the other way, swing 30–45°
(eased `io` — an `out` from rest leaps), hold, swing back accelerating (`in`) into the frame, list the arrival in
`impact`, then rebound −3°, +1°, 0.

**Drop something in** (trash, download, save): a hidden part (`hidden: true`) fades in near the start of its path,
`move` along an arc (`out` up, `in` down), fades out where it enters the container; the container squashes
`[1.08, 0.84]` on arrival and recovers `[0.96, 1.06]` → `[1, 1]` over ~15 frames.

**Hit and squash** (stop, sidebar, plug): the moving part arrives with `in` (accelerating) and stops dead —
`impact: [frame]`; the thing it hits reacts from that frame: two `lin` frames of squash, then a slow `io` recovery.

**Draw on** (check, signature, chart line): part with `len: true`; `draw` 100 → 0 quickly (or start from `rest0`),
then 0 → 100 over 10–16 frames. The runtime hides the round cap while nothing is drawn.

**Morph** (arrow head spreading, page corner folding, list lines): `d` keys rebuilt from a small function so the
command sequence never changes, e.g. `HEAD = (w = 7, top = 5) => \`M${12 - w} ${top + 7}L12 ${top}L${12 + w} ${top + 7}\``.

**Spin with symmetry** (gear, plus, refresh): `sym: { part: angle }`. Hover can end one symmetric step on (gear: 60°),
the click a full turn; use `herm` for the spin so it accelerates over ~7 frames and decelerates over ~15–20.

**Flip around the vertical axis** (card, coin, badge): `scale` `[cos θ, 1]` via `turn([[0, 0, 0], [7, 28, 2], [20, 180, 10]])`;
list the edge-on frames (θ = 90°, 270°) in `spin`.

**Stagger a set** (list rows, dots, rays): `stagger(['r0', 'r1', 'r2'], 'x', keys, 3)` — each 3 frames after the
previous.

**Pulse a centre** (hub, dot, core): `scale` 100 → 130–145 → 60–85 → 125 → 92 → 100, against the main part's motion.

## Common failures and fixes

| check.mjs says | usually means | fix |
|---|---|---|
| hard start at frame 1 | an `out` ease from rest, or a first key only 3–5 frames out | `io` / `in` on the first key, or a longer run-up |
| hard stop mid-motion | two keys with different eases meeting at speed | one smooth `herm` through the turning point, or a later stop |
| hand-over jerk after a short hover | hover and click move the part in opposite directions, or hover moves something the click does not | make the hover a small copy of the click's opening |
| hover / click too small | motion inside the icon's own outline | travel further: out of the frame and back, bigger swings |
| still picture differs | a coordinate changed, or an extra part is visible at rest | copy coordinates exactly; `hidden` / `rest0` for extras |
| click ends away from still | a last key is not the rest value | end every track at rest, or declare `sym` / `handoff` |

## Things that read as "factory-made"

- every icon doing the same scale-pulse or wobble;
- motion that has nothing to do with what the button does;
- a single part doing everything at once, with no wind-up and no follow-through;
- tiny moves you only notice at 96 px.
