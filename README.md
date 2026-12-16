<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/logo-dark.svg">
  <img src="./docs/images/logo-light.svg" width="224" alt="The motion-icon logo: the name in the middle of three rings of small line icons that fade outwards and slowly turn; one at a time an inner icon swells, turns gold and acts out its click.">
</picture>

<p align="center">
<a href="https://www.npmjs.com/package/vulpes-icons-skill"><img src="https://img.shields.io/npm/v/vulpes-icons-skill?style=flat-square&amp;labelColor=25282f&amp;label=vulpes-icons-skill&amp;logo=npm&amp;logoColor=ffffff&amp;color=ae454a" alt="vulpes-icons-skill on npm"></a>
<a href="./skills/motion-icon/SKILL.md"><img src="https://img.shields.io/badge/Agents-70%2B-16759f?style=flat-square&amp;labelColor=25282f" alt="Works in 70+ agents"></a>
<a href="./LICENSE.md"><img src="https://img.shields.io/badge/License-MIT%20%2B%20Commons%20Clause-626775?style=flat-square&amp;labelColor=25282f" alt="MIT with Commons Clause"></a>
<a href="https://github.com/patton174/vulpes-icons-skill/stargazers"><img src="https://img.shields.io/github/stars/patton174/vulpes-icons-skill?style=flat-square&amp;labelColor=25282f&amp;logo=github&amp;logoColor=white&amp;label=Stars&amp;color=e6b75d" alt="GitHub Stars"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/hero-en-dark.svg">
  <img src="./docs/images/hero-en-light.svg" width="100%" alt="A terminal: someone asks their agent to animate the Tabler bell for a notifications button; the skill fetches the icon, writes its story, passes the check and writes the files. Beside it, the bell rings.">
</picture>

<!-- nav:start -->
<p align="center"><a href="https://patton174.github.io/vulpes-icons/"><img src="./docs/images/nav-site-en.svg" width="25%" height="48" alt="See the icons"></a><a href="https://github.com/patton174/vulpes-icons"><img src="./docs/images/nav-all-en.svg" width="29%" height="48" alt="Icon library"></a><a href="./skills/motion-icon/SKILL.md"><img src="./docs/images/nav-guide-en.svg" width="27%" height="48" alt="SKILL.md"></a><a href="./README.zh-CN.md"><img src="./docs/images/nav-lang-en.svg" width="19%" height="48" alt="中文"></a></p>
<!-- nav:end -->

</div>

<br>

Give an AI agent one line icon and it hands back an animated version. At rest the animated icon is exactly the
original. On hover it plays a short preview, and on click a small story about what the button does. The result is
checked against a measurable quality bar.

The skill works with icons from **Lucide, Tabler, Heroicons, Iconoir and Feather**. Its output plays with
[vulpes-icons](https://github.com/patton174/vulpes-icons) in React, Vue, plain JS or as a web component.

## How it works

| | step | what happens |
|---|---|---|
| 1 | **Story** | one or two sentences: what does the button do, acted out? |
| 2 | **Prototype** | `fetch.mjs` finds the original drawing and lists its pieces with coordinates |
| 3 | **Scaffold** | `new.mjs` writes `<name>.icon.mjs` from the prototype |
| 4 | **Parts and motion** | the agent groups the pieces into parts and writes the click, then the hover |
| 5 | **Check** | `check.mjs` until it passes: durations, distances, no hard stops, hover-to-click hand-over, still picture = original |
| 6 | **Preview** | `preview.mjs` makes a page to watch it at 16–96 px, light and dark, in slow motion |
| 7 | **Export** | `export.mjs` writes the JSON the runtime plays, with usage snippets |
| 8 | **Contribute** | only if you ask: `contribute.mjs` sends it to the library as a pull request |

The full workflow is in [SKILL.md](./skills/motion-icon/SKILL.md).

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
| `SKILL.md` | the workflow above, written for the agent, with the rules for a good story |
| `scripts/fetch.mjs` | search the five libraries, fetch an icon, list its pieces with coordinates |
| `scripts/new.mjs` | scaffold `<name>.icon.mjs` from a prototype |
| `scripts/check.mjs` | the quality bar: PASS/FAIL, the numbers, a speed sparkline, and a fix for each problem |
| `scripts/preview.mjs` | a self-contained HTML page: sizes 16–96 px, light and dark, slow motion, frame strips |
| `scripts/export.mjs` | plain JSON for the runtime, plus usage snippets |
| `scripts/contribute.mjs` | send the icon to the vulpes-icons library as a pull request, credited to you and your agent |
| `reference/` | the data format, motion recipes, the prototype libraries and their licences |
| `examples/` | four finished icons (path morph and fly-out, an impact, a spin with symmetry, a swing with drawn-on strokes) |

You can use the scripts without an agent too:

```bash
node skills/motion-icon/scripts/new.mjs tabler:bell
node skills/motion-icon/scripts/check.mjs bell.icon.mjs
node skills/motion-icon/scripts/preview.mjs bell.icon.mjs
```

## Send your icon to the library

Made an icon you like? Ask your agent to contribute it, or run:

```bash
node skills/motion-icon/scripts/contribute.mjs bell.icon.mjs --agent "Claude Code" --story "rings, then settles"
```

With the [GitHub CLI](https://cli.github.com/) logged in, it re-checks the icon, makes sure the library does not have it
yet, forks [vulpes-icons](https://github.com/patton174/vulpes-icons) and opens a pull request with two files: the icon
as plain JSON and the original drawing. The icon is credited to your GitHub login and the agent you name; once merged,
the website shows your avatar and the agent's logo next to it. A review bot checks the pull request and comments with a
looping preview. `--dry-run` writes the two files to `./vulpes-icons-pr/` instead. See the library's
[CONTRIBUTING.md](https://github.com/patton174/vulpes-icons/blob/main/CONTRIBUTING.md).

## Born in Vulpes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/vulpes-app-en-dark.webp">
  <img src="./docs/images/vulpes-app-en-light.webp" width="880" alt="Vulpes, an AI writers' room for web fiction: Chapter 300, still on canon. Free download at novel-agent.cn">
</picture>

The quality bar this skill checks against was worked out while drawing the icons for **[Vulpes](https://novel-agent.cn/)**,
a desktop workbench for writing long novels with AI. Four assistants plan the book, draft chapters, check each one for
contradictions and the AI tone, and keep track of who knows what and which threads are still open, so chapter 300
still agrees with chapter 3. Your manuscripts stay on your computer and you bring your own model key. Free for macOS
and Windows; the interface is in Chinese. **[Download →](https://novel-agent.cn/download/)**

## Updating the bundled runtime

`node tools/sync-lib.mjs` rebuilds `skills/motion-icon/scripts/lib/` from a vulpes-icons checkout next to this one
(`../vulpes-icons`).

## Licence

MIT with the [Commons Clause](https://commonsclause.com/): free to use, at home or at work, for any project, paid work
for clients included; not to sell (no selling the skill, and no paid product, hosted service or support whose value
comes mainly from it). **The icons you make are yours, commercial use included.** Full terms: [LICENSE.md](./LICENSE.md).

The still drawing of an icon keeps the licence of the library it came from (all five allow commercial use;
`reference/libraries.md` lists them). The example icons' drawings are from Lucide (ISC) and Tabler Icons (MIT), and
`scripts/lib/` is a copy of vulpes-icons under plain MIT; see [THIRD-PARTY.md](./THIRD-PARTY.md). The Vulpes banner
(`docs/images/vulpes-app-*`) shows the Vulpes app and its logo and is not covered by this licence.
