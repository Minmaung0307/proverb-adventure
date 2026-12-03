import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const sw = readFileSync('public/sw.js', 'utf8')
const prepare = readFileSync('scripts/prepare-offline.mjs', 'utf8')
const app = readFileSync('src/App.tsx', 'utf8')
const version = app.match(/Content v0\.(\d+)/)?.[1]
assert.ok(version, 'Missing app content version')
assert.ok(sw.includes('proverb-adventure-v66-/*__BUILD_ID__*/'), 'Offline cache must change for each build')
assert.match(prepare, /createHash\('sha256'\)/)
assert.match(sw, /\/\*__PRECACHE_ASSETS__\*\//)
assert.match(prepare, /\/\*__PRECACHE_ASSETS__\*\//)
assert.match(sw, /req\.mode === 'navigate'/)
assert.match(sw, /caches\.match\('\/index\.html'\)/)
for (const path of ['public/manifest.webmanifest','public/icons/icon-192.png','public/icons/icon-512.png']) {
  assert.ok(existsSync(path), `${path} missing`)
}
console.log('offline source checks passed (browser offline behavior still needs manual testing)')
