import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
const root = resolve(import.meta.dirname, '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
for (const [name, command] of Object.entries(pkg.scripts)) {
  const match = command.match(/^node\s+(\S+\.mjs)\s*$/)
  if (match) assert.ok(existsSync(join(root, match[1])), `npm script ${name} references missing ${match[1]}`)
}
for (const path of ['src/App.tsx', 'src/levelData.ts', 'src/App.css', 'public/sw.js', 'public/manifest.webmanifest', 'tests/verify-content.mjs', 'tests/verify-examples-v42.mjs']) {
  assert.ok(existsSync(join(root, path)), `Missing required file: ${path}`)
}
const app = readFileSync(join(root, 'src/App.tsx'), 'utf8')
const data = readFileSync(join(root, 'src/levelData.ts'), 'utf8')
assert.ok(app.includes('bankForLanguage(language).length'), 'Home count must be derived from live bank')
assert.ok(data.includes('export function bankForLanguage'), 'Missing language selector')
assert.ok(!app.includes('132 proverbs') && !app.includes('98 proverbs'), 'Stale hardcoded content count')
const manifest = JSON.parse(readFileSync(join(root, 'public/manifest.webmanifest'), 'utf8'))
for (const icon of manifest.icons ?? []) {
  if (icon.src.startsWith('http') || icon.src.startsWith('data:')) continue
  assert.ok(existsSync(join(root, 'public', icon.src.replace(/^\//, ''))), `Missing manifest icon: ${icon.src}`)
}
console.log('Preflight passed: npm scripts, core files, dynamic counts and manifest icons')
