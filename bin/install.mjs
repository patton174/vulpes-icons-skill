#!/usr/bin/env node
// npx vulpes-icons-skill — install the motion-icon skill into your coding agents.
//
// Which agents you have and where each one keeps its skills is the job of the `skills` CLI (vercel-labs/skills, MIT),
// which knows 80 of them (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, GitHub Copilot …). This only points it at
// the copy of the skill inside this package, with two defaults of our own:
//   - user-wide (-g): the skill makes icons for any project. --project installs into the current project instead.
//   - no usage data: DISABLE_TELEMETRY=1, unless you have set it (or DO_NOT_TRACK) yourself.
// Every other option goes straight to `skills add`: -a claude-code codex, -y, --copy, --list …
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SKILL = fileURLToPath(new URL('../skills/motion-icon', import.meta.url))
const CLI = fileURLToPath(import.meta.resolve('skills/bin/cli.mjs'))

const args = process.argv.slice(2)
if (args.includes('-h') || args.includes('--help')) {
  console.log(`Install the motion-icon skill (animated line icons) into your coding agents.

  npx vulpes-icons-skill                         pick your agents from the ones found; user-wide
  npx vulpes-icons-skill -a claude-code codex -y  straight into these two, no questions
  npx vulpes-icons-skill --project               into the current project instead of user-wide

Agents and their folders come from the skills CLI (https://github.com/vercel-labs/skills).
Its options for \`skills add\` work here too:
`)
  spawnSync(process.execPath, [CLI, 'add', '--help'], { stdio: 'inherit' })
  process.exit(0)
}

const project = args.includes('--project')
const rest = args.filter((a) => a !== '--project')
const scope = project || rest.includes('-g') || rest.includes('--global') ? [] : ['-g']
const env = { ...process.env }
if (env.DISABLE_TELEMETRY === undefined && env.DO_NOT_TRACK === undefined) env.DISABLE_TELEMETRY = '1'

const run = spawnSync(process.execPath, [CLI, 'add', SKILL, ...scope, ...rest], { stdio: 'inherit', env })
if (run.error) {
  console.error(`vulpes-icons-skill: could not start the skills CLI (${path.relative(process.cwd(), CLI)}): ${run.error.message}`)
  process.exit(1)
}
process.exit(run.status ?? 1)
