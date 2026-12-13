# motion-icon — an agent skill for animated line icons

Give an AI agent one line icon and it hands back an animated version. At rest the animated icon is exactly the
original. On hover it plays a short preview, and on click a small story about what the button does. The result is
checked against a measurable quality bar.

The skill works with icons from **Lucide, Tabler, Heroicons, Iconoir and Feather**. Its output plays with
[vulpes-icons](https://github.com/patton174/vulpes-icons) in React, Vue, plain JS or as a web component ([see them all](https://patton174.github.io/vulpes-icons/)).

```
> make the bell icon from Tabler animated: it's our notifications button

  fetch tabler:bell → split into bell + clapper, origin at the top knob
  story: tips back, swings in shrinking arcs, clapper lags behind, sound waves drawn on each side
  check: PASS  hover 25 f, peak 3.4 · click 47 f, peak 6.2 · still = prototype
  → bell.icon.mjs, bell.preview.html, bell.json
```

## Install

The skill is the `motion-icon/` folder, a standard `SKILL.md` skill. Copy it to wherever your agent loads skills from.

```bash
git clone https://github.com/patton174/vulpes-icons-skill
cp -r vulpes-icons-skill/motion-icon ~/.claude/skills/        # Claude Code (user-wide)
cp -r vulpes-icons-skill/motion-icon .claude/skills/          # Claude Code (one project)
```

Other agents that read `SKILL.md` folders work the same way. For agents that don't, point them at
`motion-icon/SKILL.md`.

The scripts need Node ≥ 20 and network access, to fetch the original icon from npm through jsDelivr or Iconify. There
is nothing to install: the scripts carry their own copy of the vulpes-icons runtime and checker in
`motion-icon/scripts/lib/`.

## What's inside

| | |
|---|---|
| `SKILL.md` | the workflow: story first → prototype → parts → click and hover → check → preview → export |
| `scripts/fetch.mjs` | search the five libraries, fetch an icon, list its pieces with coordinates |
| `scripts/new.mjs` | scaffold `<name>.icon.mjs` from a prototype |
| `scripts/check.mjs` | the quality bar: PASS/FAIL, the numbers, a speed sparkline, and a fix for each problem |
| `scripts/preview.mjs` | a self-contained HTML page: sizes 16–96 px, light and dark, slow motion, frame strips |
| `scripts/export.mjs` | plain JSON for the runtime, plus usage snippets |
| `reference/` | the data format, motion recipes, the prototype libraries and their licences |
| `examples/` | four finished icons (path morph and fly-out, an impact, a spin with symmetry, a swing with drawn-on strokes) |

You can use the scripts without an agent too:

```bash
node motion-icon/scripts/new.mjs tabler:bell
node motion-icon/scripts/check.mjs bell.icon.mjs
node motion-icon/scripts/preview.mjs bell.icon.mjs
```

## Updating the bundled runtime

`node tools/sync-lib.mjs` rebuilds `motion-icon/scripts/lib/` from a vulpes-icons checkout next to this one
(`../vulpes-icons`).

## Licence

MIT. The example icons' still drawings are from Lucide (ISC) and Tabler Icons (MIT); see [THIRD-PARTY.md](./THIRD-PARTY.md). Icons you make
keep the licence of the library their drawing came from. `reference/libraries.md` lists them.
