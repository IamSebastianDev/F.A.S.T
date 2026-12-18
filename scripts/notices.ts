// THIRD-PARTY-NOTICES.txt: the licences of everything in a build that isn't ours.
//   - the JavaScript packages in the bundle (package.json "dependencies", and theirs), fonts included: the Open Font
//     License asks for its text to travel with the fonts;
//   - the Rust crates of the desktop app, from a cargo-about report named by FAST_RUST_NOTICES (the release workflow
//     makes one with src-tauri/about.toml). The browser build has no Rust in it.
// vite.config.ts adds the file to every build.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

type Package = { version: string; license?: string; homepage?: string; repository?: string | { url: string }; dependencies?: Record<string, string> }

const ROOT = resolve(import.meta.dirname, '..')
const LICENCE_FILE = /^(licen[cs]e|copying|ofl)(\.(md|txt))?$|^licen[cs]e-/i
const RULE = '='.repeat(80)
const LINE = '-'.repeat(80)

const folder = (name: string) => join(ROOT, 'node_modules', name)
const manifest = (path: string) => JSON.parse(readFileSync(join(path, 'package.json'), 'utf8')) as Package

/** The packages that ship in the bundle, each once, by name. */
const shipped = () => {
  const found = new Map<string, Package>()
  const visit = (name: string) => {
    if (found.has(name)) return
    const pkg = manifest(folder(name))
    found.set(name, pkg)
    Object.keys(pkg.dependencies ?? {}).forEach(visit)
  }
  Object.keys(manifest(ROOT).dependencies ?? {}).forEach(visit)
  return [...found].sort(([a], [b]) => a.localeCompare(b))
}

const source = ({ repository, homepage }: Package) => (typeof repository === 'string' ? repository : (repository?.url ?? homepage ?? '')).replace(/^git\+/, '')

const entry = ([name, pkg]: [string, Package]) => {
  const texts = readdirSync(folder(name)).filter((f) => LICENCE_FILE.test(f)).map((f) => readFileSync(join(folder(name), f), 'utf8').trim())
  const head = [`${name} ${pkg.version}`, `License: ${pkg.license ?? 'see below'}`, source(pkg) && `Source: ${source(pkg)}`].filter(Boolean).join('\n')
  return `${LINE}\n${head}\n${LINE}\n\n${texts.join('\n\n') || `(The package carries no licence text; ${pkg.license ?? 'its licence'} applies.)`}\n`
}

const section = (title: string, body: string) => `${RULE}\n${title}\n${RULE}\n\n${body}\n`

export const notices = (rustReport = process.env.FAST_RUST_NOTICES) => {
  if (rustReport && !existsSync(rustReport)) throw new Error(`no Rust licences at ${rustReport}`)
  return [
    'F.A.S.T.: credits and third-party notices\n',
    section('Music', '"Neon Horizons" and "Neon Speedster" were made with Suno, under a commercial licence.'),
    section('Use of generative AI', 'Generative AI helped make the code, the text and the audio of this game.'),
    section('JavaScript packages and fonts', shipped().map(entry).join('\n')),
    ...(rustReport ? [section('Rust crates (desktop app)', readFileSync(rustReport, 'utf8').trim())] : []),
  ].join('\n')
}
