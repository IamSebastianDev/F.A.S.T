// `npm version` runs this after changing package.json: it copies the version into the Rust crate, so both agree.
// tauri.conf.json reads package.json by itself. npm then commits and tags.
import { readFileSync, writeFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }

const set = (file: string, pattern: RegExp) => {
  const text = readFileSync(file, 'utf8')
  if (!pattern.test(text)) throw new Error(`no version to set in ${file}`)
  writeFileSync(file, text.replace(pattern, `$1${version}$2`))
}

set('src-tauri/Cargo.toml', /^(version = ")[^"]+(")/m)
set('src-tauri/Cargo.lock', /(name = "fast"\nversion = ")[^"]+(")/)
console.log(`version ${version}: package.json, Cargo.toml and Cargo.lock agree`)
