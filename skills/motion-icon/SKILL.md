---
name: motion-icon
description: Make an animated line icon — a hover preview plus a click story — from a Lucide, Tabler, Heroicons, Iconoir or Feather icon, checked against a measurable quality bar (enough motion, no jerks, smooth hand-over from hover to click, still picture identical to the original). Use when asked to animate an icon, make a motion or animated icon, or give an SVG line icon a hover / click animation.
license: MIT with the Commons Clause (free to use, not to sell; the icons you make are yours, commercial use included). See LICENSE.md
---

# Motion icon

You turn one line icon into a **motion icon**:

- **at rest** it is exactly the original drawing (pixel for pixel);
- **hover / keyboard focus** plays a short *preview* (20–28 frames at 60 fps);
- **click** plays a small *story* that acts out what the button does (40–60 frames).

The result is a plain data file — the drawing split into parts, plus keyframe tracks — that the
[vulpes-icons](https://github.com/patton174/vulpes-icons) runtime plays in React, Vue, plain JS or as a web component.

All scripts are in `scripts/` next to this file (below: `$S`). Run them with Node ≥ 20 in the folder where the icon
should live. Nothing to install: the scripts carry their own copy of the runtime and checker.

## Workflow

1. **Write the story first**, in one or two sentences, before touching numbers. What does the button do, and how would
   *this drawing* act it out? Trash → the lid swings open, something drops in, the lid slams shut. Send → the arrow
   crouches, shoots off the top, comes back from below. Settings → the gear twists back, then whips round. A story
   uses the icon's own parts; a generic wiggle, pulse or spin is not a story. If the user named the button's purpose,
   use it; otherwise infer it from the icon and say what you assumed.
2. **Pick the prototype.** `node $S/fetch.mjs --search <words>` lists matches in the five libraries;
   `node $S/fetch.mjs <library>:<name>` prints one (normalised SVG + every piece with its coordinates). If the project
   already uses one of these libraries, take the icon from that library.
3. **Scaffold.** `node $S/new.mjs <library>:<name>` writes `<name>.icon.mjs` (one part per piece) and
   `<name>.prototype.svg` (what the still picture is compared with — leave it untouched).
4. **Split into parts** for the story: group pieces that move together, split a path where the story needs two parts
   to move apart, set each part's origin `o` to the point it turns or scales around (a hinge, a base, a centre).
   Never change a coordinate: the rest picture must stay the prototype. Copy markup from the `new.mjs` / `fetch.mjs`
   output, never from memory — libraries redraw icons between versions, and a remembered path is often an old one. Things that only exist during the motion
   (a dropped ball, sparks, a trail) are extra parts, invisible at rest (`hidden: true`, or `rest0: true` for strokes).
5. **Write the click, then the hover** (rules below; data format in `reference/format.md`; recipes in
   `reference/motion.md`; finished examples in `examples/`).
6. **Check until it passes:** `node $S/check.mjs <name>.icon.mjs`. It prints PASS/FAIL, the numbers, a speed
   sparkline per motion, and how to fix each problem. Fix and re-run; do not hand it over failing.
7. **Show it:** `node $S/preview.mjs <name>.icon.mjs` writes `<name>.preview.html` (self-contained: sizes 16–96 px,
   light / dark, ¼-speed slow motion, frame strips). Give the user that file to open; their eye has the last word on
   whether the story reads.
8. **Use it:** `node $S/export.mjs <name>.icon.mjs` writes `<name>.json` and prints how to use it with
   `vulpes-icons`, `vulpes-icons-react` or `vulpes-icons-vue`.
9. **Contribute it, only when the user asks** (it opens a public pull request under their GitHub account):
   `node $S/contribute.mjs <name>.icon.mjs --agent "<your agent's name>" --story "<the story in one sentence>"`.
   Use your own product name for `--agent` ("Claude Code", "Codex", "Cursor", "Gemini CLI" …): the icon is credited
   to the user's GitHub login and that agent, on the vulpes-icons website and in its ICONS.md. It needs the GitHub CLI
   logged in (`gh auth status`); it re-checks the icon, refuses one the library already has, forks
   patton174/vulpes-icons and opens the pull request without cloning. A review bot then comments with its checks and a
   looping preview. Without `gh`, `--dry-run` writes the two files to `./vulpes-icons-pr/` and says how to send them
   by hand. Give the user the pull request link.

## Keep related icons consistent

- **Another direction or a mirror image of an existing motion icon** (arrow-left of arrow-up, chevron-up of
  chevron-down, rotate-ccw of rotate-cw, redo of undo, panel-right of panel-left): do not animate it again. Write
  `{ "name": "arrow-left", "source": { … }, "derive": { "from": "arrow-up", "rotate": -90 } }` (`rotate` in degrees
  clockwise, `mirror: "x"` or `"y"`); vulpes-icons wraps the base icon's parts in one static transform, so the two
  always move the same way. Check that the transformed base matches the new prototype (`check.mjs` does).
- **A sibling of an existing icon** (user / users, lock-open / lock, minus / plus, upload / download, eye-off / eye,
  one icon in two libraries): reuse the sibling's tracks — import its data and map part names — and only change what
  the drawing forces you to (a direction, an extra part, a symmetry step). Same family, same motion.

## The quality bar (check.mjs measures all of it)

Distances are in grid units: the icon is 24 units wide.

| | hover | click |
|---|---|---|
| length | ≥ 20 frames (aim 20–28) | ≥ 40 frames (aim 40–60) |
| farthest any visible point travels | ≥ 2.5 units | ≥ 5 units |

- **No hard stops or starts:** no frame where something moves ≥ 1.2 units next to a frame where it moves less than
  half that. Deliberate collisions (a lid slamming, a plug hitting home) go in `impact: [frame]`; a part turning
  edge-on around the vertical axis goes in `spin: [frame]`.
- **Smooth hand-over:** clicking 2–16 frames into the hover must not jerk. The runtime carries each part's position
  and velocity into the click; that only works if the hover moves the same parts in the same direction as the
  click's opening move.
- **Still picture = prototype** (within 0.05 units), and the click ends on the still picture.
- Every track starts at rest and ends at rest (rest = rotate 0, scale 100, x / y 0, move [0, 0], opacity 1, draw 100,
  d = the part's own path). Exceptions: a symmetric part may end at a symmetric angle (`sym`); parts may end swapped
  if the picture is identical (`handoff: true`).

## How to make it feel right

- **Click = anticipation → action → overshoot → settle.** A short wind-up in the opposite direction (5–9 frames), the
  main action that tells the story (the biggest move), an overshoot past rest, one or two smaller rebounds, rest.
- **Two or three parts, staggered.** The lead part moves first; the others react 2–6 frames later (the can squashes
  when the lid lands, the hub pulses as the gear spins). One part doing everything reads as mechanical.
- **Hover is only a preview** of the click's opening: the same parts, the same direction, smaller, then back. Never
  move against the click's first direction, and never put something in the hover that the click does not continue
  (satellites, rewinds) — the hand-over would cancel out into a dead stop.
- **Ease every start.** A big move from rest needs a 7–18 frame run-up; the second frame should move < 1.2 units.
  Use `herm` (per-frame Hermite samples with explicit velocities) for long, continuous moves; use eased keys
  (`io` default, `in` to accelerate into something, `out` to decelerate out of a hit) for short ones.
- **Big enough to see at 16 px.** One grid unit is 0.67 px at 16 px. Peaks of 3–6 units (hover) and 6–15 units (click)
  read well; flying fully out of the frame and back is fine when hidden by opacity.
- **Only temporary extras.** Extra parts appear during the motion and are gone by the end; the drawing at rest never
  changes.
- **Respect the licence.** The drawing belongs to the prototype library; keep `source` so its notice travels with the
  icon (`reference/libraries.md`).

## Files

- `reference/format.md` — parts, tracks, properties, easing, optional fields, authoring helpers
- `reference/motion.md` — recipes (lift, swing, drop-in, draw-on, squash, flip, spin, morph) and common failures
- `reference/libraries.md` — the five prototype libraries: stroke widths, naming, licences
- `examples/` — `arrow-up` (path morph, fly-out), `panel-left` (impact), `settings` (`herm`, symmetry), `bell` (Tabler;
  nested parts, strokes drawn on with `rest0`); each passes `check.mjs`
