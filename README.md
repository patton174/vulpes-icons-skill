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

One command puts the skill into the coding agents you use. It finds Claude Code, Codex, Cursor, Gemini CLI, OpenCode,
GitHub Copilot and 70-odd others on your machine and asks which ones to install into:

```bash
npx vulpes-icons-skill                           # pick your agents; the skill works in every project
npx vulpes-icons-skill -a claude-code codex -y   # straight into these two, no questions
npx vulpes-icons-skill --project                 # only the project you are in
```

The installer needs Node ≥ 22.20. The list of agents and where each one keeps its skills come from the
[skills](https://github.com/vercel-labs/skills) CLI, so its `skills add` options work here too (`--copy`, `--list` …);
the installer turns off that CLI's anonymous usage data unless you set `DISABLE_TELEMETRY` or `DO_NOT_TRACK` yourself.

Without npm: `npx skills add patton174/vulpes-icons-skill -g`, or copy `skills/motion-icon/` (a standard `SKILL.md`
skill) to your agent's skills folder, e.g. `~/.claude/skills/` for Claude Code.

The skill's scripts need Node ≥ 20 and network access, to fetch the original icon from npm through jsDelivr or
Iconify. There is nothing else to install: they carry their own copy of the vulpes-icons runtime and checker in
`skills/motion-icon/scripts/lib/`.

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
node skills/motion-icon/scripts/new.mjs tabler:bell
node skills/motion-icon/scripts/check.mjs bell.icon.mjs
node skills/motion-icon/scripts/preview.mjs bell.icon.mjs
```

## Updating the bundled runtime

`node tools/sync-lib.mjs` rebuilds `skills/motion-icon/scripts/lib/` from a vulpes-icons checkout next to this one
(`../vulpes-icons`).

## Licence

MIT with the [Commons Clause](https://commonsclause.com/): free to use, at home or at work, for any project, paid work
for clients included; not to sell (no selling the skill, and no paid product, hosted service or support whose value
comes mainly from it). **The icons you make are yours, commercial use included.** Full terms: [LICENSE.md](./LICENSE.md).

The still drawing of an icon keeps the licence of the library it came from (all five allow commercial use;
`reference/libraries.md` lists them). The example icons' drawings are from Lucide (ISC) and Tabler Icons (MIT), and
`scripts/lib/` is a copy of vulpes-icons under plain MIT; see [THIRD-PARTY.md](./THIRD-PARTY.md).
