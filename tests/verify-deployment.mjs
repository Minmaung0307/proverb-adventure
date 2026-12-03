import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
const root = resolve(import.meta.dirname, '..')
const config = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8'))
assert.equal(config.hosting.public, 'dist')
assert.ok(config.hosting.rewrites.some(x => x.source === '**' && x.destination === '/index.html'))
assert.ok(config.hosting.headers.some(x => x.source === '/sw.js'))
assert.ok(existsSync(join(root, 'scripts/prepare-offline.mjs')))
assert.match(readFileSync(join(root, 'public/sw.js'), 'utf8'), /__PRECACHE_ASSETS__/)
console.log('Firebase Hosting SPA routing and offline build configuration verified')
