// Send a finished motion icon to the vulpes-icons library as a pull request, credited to you and the agent you used.
//   node contribute.mjs <name.icon.mjs | name.json> --agent "<agent name>" [--story "<one sentence>"] [--github <login>] [--dry-run]
// Needs the GitHub CLI (gh), logged in: it forks patton174/vulpes-icons, adds icons/<library>/<name>.json and
// prototypes/<library>/<name>.svg on a new branch of your fork, and opens the pull request — all through the GitHub
// API, nothing cloned. Without gh (or with --dry-run) it writes the two files into ./vulpes-icons-pr/ and says what to do.
// It publishes the icon under the user's name: run it only when the user asked to contribute.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { loadIcon, prototypeFor } from './_common.mjs'
import { checkIcon, AGENT_NAME, GITHUB_LOGIN } from './lib/vulpes-icons.mjs'

const UPSTREAM = 'patton174/vulpes-icons'
const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const file = args.find((a, i) => !a.startsWith('--') && !['--agent', '--story', '--github'].includes(args[i - 1]))
if (!file) {
  console.log('usage: node contribute.mjs <name.icon.mjs | name.json> --agent "<agent name>" [--story "<one sentence>"] [--github <login>] [--dry-run]')
  process.exit(1)
}
const fail = (msg) => {
  console.log(msg)
  process.exit(1)
}

// 1. only an icon that passes, against its prototype
const def = await loadIcon(file)
const proto = prototypeFor(file, def)
if (!proto) fail(`no ${def.name}.prototype.svg next to ${file}: make the icon with new.mjs, which writes it`)
const r = checkIcon(def, { prototype: proto })
if (!r.ok) fail(`${def.name} does not pass yet:\n  ${r.problems.join('\n  ')}\nRun node check.mjs ${file} and fix it first.`)
const lib = def.source?.library
if (!lib) fail(`${def.name} has no source: { library, name }`)
const agent = opt('--agent')
if (agent !== undefined && !AGENT_NAME.test(agent)) fail(`--agent "${agent}": a short name, letters, digits, spaces and . + - _ (like "Claude Code" or "Codex")`)

// 2. not in the library yet
const exists = await fetch(`https://raw.githubusercontent.com/${UPSTREAM}/main/icons/${lib}/${def.name}.json`, { signal: AbortSignal.timeout(15000) }).then((x) => x.ok, () => false)
if (exists) fail(`vulpes-icons already has ${lib}/${def.name}. To suggest a better motion, open an issue: https://github.com/${UPSTREAM}/issues`)

// 3. who it is from
const gh = (a, input) => spawnSync('gh', a, { encoding: 'utf8', input: input === undefined ? undefined : JSON.stringify(input) })
const hasGh = gh(['auth', 'status']).status === 0
const login = opt('--github') ?? (hasGh ? gh(['api', 'user', '--jq', '.login']).stdout.trim() : undefined)
const story = opt('--story')
const files = (credit) => {
  const { name, source, ...rest } = def
  return {
    [`icons/${lib}/${def.name}.json`]: JSON.stringify({ name, source, credit, ...rest }) + '\n',
    [`prototypes/${lib}/${def.name}.svg`]: proto.endsWith('\n') ? proto : proto + '\n'
  }
}
const title = `Add ${lib}/${def.name}`
const body = (credit) =>
  [
    `Adds the motion icon \`${lib}/${def.name}\`${credit.agent ? `, made with ${credit.agent}` : ''} and the [motion-icon skill](https://github.com/patton174/vulpes-icons-skill).`,
    '',
    story ? `**Story:** ${story.replace(/[\r\n]+/g, ' ').slice(0, 300)}` : '',
    '',
    `- hover: ${r.hover.frames} frames, moves up to ${r.hover.peak} units`,
    `- click: ${r.click.frames} frames, moves up to ${r.click.peak} units`,
    `- still picture vs the official drawing: ${r.still} units`,
    '',
    'The icon review bot will comment with the checks and a looping preview.'
  ]
    .filter((l, i, a) => l || a[i - 1])
    .join('\n')

if (!login || !hasGh || args.includes('--dry-run')) {
  const credit = { github: login ?? '<your-github-login>', ...(agent ? { agent } : {}) }
  const out = path.resolve('vulpes-icons-pr')
  for (const [p, text] of Object.entries(files(credit))) {
    fs.mkdirSync(path.join(out, path.dirname(p)), { recursive: true })
    fs.writeFileSync(path.join(out, p), text)
  }
  console.log(`${args.includes('--dry-run') ? 'Dry run' : hasGh ? 'Could not read your GitHub login (pass --github <login>)' : 'The GitHub CLI (gh) is not installed or not logged in'}: wrote ${path.relative(process.cwd(), out)}/
To contribute by hand: fork https://github.com/${UPSTREAM}, add these two files at the same paths${login ? '' : ' (put your GitHub login in "credit")'}, and open a pull request titled "${title}".`)
  process.exit(args.includes('--dry-run') ? 0 : 1)
}
if (!GITHUB_LOGIN.test(login)) fail(`"${login}" is not a GitHub login`)
const credit = { github: login, ...(agent ? { agent } : {}) }

// 4. fork (or, for the library's own owner, a branch of the library), one commit with the two files, the pull request
const api = (a, input) => {
  const x = gh(['api', ...a, ...(input === undefined ? [] : ['--input', '-'])], input)
  if (x.status !== 0) fail(`gh api ${a.join(' ')} failed: ${(x.stderr || x.stdout).trim().slice(0, 300)}`)
  return x.stdout.trim() ? JSON.parse(x.stdout) : null
}
const own = login.toLowerCase() === UPSTREAM.split('/')[0].toLowerCase()
let repo = UPSTREAM
if (!own) {
  repo = api(['-X', 'POST', `repos/${UPSTREAM}/forks`]).full_name
  for (let i = 0; i < 20 && gh(['api', `repos/${repo}/git/ref/heads/main`]).status !== 0; i++) await new Promise((ok) => setTimeout(ok, 3000))
  gh(['api', '-X', 'POST', `repos/${repo}/merge-upstream`, '-f', 'branch=main'])
}
const main = api([`repos/${UPSTREAM}/git/ref/heads/main`]).object.sha
const base = api([`repos/${UPSTREAM}/git/commits/${main}`]).tree.sha
const tree = api(['-X', 'POST', `repos/${repo}/git/trees`], {
  base_tree: base,
  tree: Object.entries(files(credit)).map(([p, content]) => ({ path: p, mode: '100644', type: 'blob', content }))
}).sha
const commit = api(['-X', 'POST', `repos/${repo}/git/commits`], { message: `${title}\n\nMade with ${credit.agent ?? 'the motion-icon skill'}.`, tree, parents: [main] }).sha
let branch = `icon/${lib}-${def.name}`
if (gh(['api', `repos/${repo}/git/ref/heads/${branch}`]).status === 0) branch += `-${Date.now().toString(36)}`
api(['-X', 'POST', `repos/${repo}/git/refs`], { ref: `refs/heads/${branch}`, sha: commit })
const pr = api(['-X', 'POST', `repos/${UPSTREAM}/pulls`], { title, body: body(credit), head: own ? branch : `${login}:${branch}`, base: 'main', maintainer_can_modify: true })
console.log(`Opened ${pr.html_url}
Credited to ${login}${credit.agent ? ` · ${credit.agent}` : ''}. The review bot will comment with the checks and a looping preview; a maintainer decides on the story.`)
