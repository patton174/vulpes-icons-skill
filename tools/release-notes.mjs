// Generate local release notes. Uses the same sibling checkout as tools/hero.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'

const root = path.resolve(import.meta.dirname, '..')
const { values, positionals } = parseArgs({allowPositionals:true, options:{
  library:{ type:'string' }, offline:{ type:'boolean' }, final:{ type:'boolean' }
}})
const library = path.resolve(values.library || path.join(root, '../vulpes-icons'))
const load = file => import(pathToFileURL(path.join(library, file)))
const { renderRelease } = await load('scripts/release/render.mjs')
const { versionOf } = await load('scripts/release/changes.mjs')
const { loadIconsOnly } = await load('scripts/load.mjs')
const { spanOf } = await load('packages/core/dist/plan.js')
const { GITHUB_LOGIN } = await load('packages/core/dist/safe.js')
const git = (...args) => execFileSync('git', args, { cwd:root, encoding:'utf8' }).trim()
const commit = ref => git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}')
const pkg = ref => JSON.parse(git('show', ref + ':package.json'))
if (positionals.length !== 1) throw new Error('Usage: npm run release:preview -- X.Y.Z')
const version = versionOf(positionals[0]), tag = 'v' + version
const spec = JSON.parse(fs.readFileSync(path.join(root,'docs/releases',version+'.json'),'utf8'))
const base = commit(spec.base), head = commit(spec.snapshot || 'HEAD')
git('merge-base','--is-ancestor',base,head)
const draft = !values.final
if ((!draft || spec.snapshot) && pkg(head).version !== version)
  throw new Error('Release version differs from package.json at the selected commit')
if (!draft && head !== commit('HEAD')) throw new Error('Select the release commit before generating final notes')
const defs = loadIconsOnly().lucide
const rows = spec.features.map(({icon:name,github,component,path:file,description}, i) => {
  const icon = defs.find(d=>d.name===name)
  if (!icon || !GITHUB_LOGIN.test(github) || !/^skills\/motion-icon\/[a-zA-Z0-9._/-]+$/.test(file)) throw new Error('Invalid feature ' + i)
  git('cat-file','-e',head + ':' + file)
  return {
    key:name, icon, component, path:file, description, status:'added', credit:{github},
    file:'assets/'+name+'.svg', frames:[spanOf(icon.hover),spanOf(icon.click)]
  }
})
const url = 'https://github.com/patton174/vulpes-icons-skill'
const ref = draft ? head : tag
const {out}=await renderRelease({
  kind:'skill', draft, sample:draft && Boolean(spec.snapshot), base, ref, url, version, tag,
  title:spec.title, summary:spec.summary, previous:pkg(base).version, rows,
  commands:['',' --project'].map(scope=>'npx vulpes-icons-skill@'+version+scope),
  compare:url+'/compare/'+base+'...'+ref
},{root, offline:values.offline})
console.log(path.join(out,'index.html'))
