import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const cloud = readFileSync('src/cloudSyncRuntime.ts','utf8')
const app = readFileSync('src/App.tsx','utf8')
assert.match(cloud,/cachedOffline/, 'Offline account must use local cache')
assert.match(cloud,/catch \{ return false \}/, 'Offline same-account visits must not block startup')
assert.match(app,/addEventListener\('online',reconnect\)/, 'Reconnect must sync automatically')
assert.match(app,/removeEventListener\('online',reconnect\)/, 'Reconnect listener must be cleaned up')
console.log('Offline signed-in fallback and automatic reconnect wiring verified (browser QA still required)')
