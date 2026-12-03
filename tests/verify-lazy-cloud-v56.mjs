import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
const entry = readFileSync('src/cloudSync.ts','utf8')
const runtime = readFileSync('src/cloudSyncRuntime.ts','utf8')
assert.match(entry, /import\('\.\/cloudSyncRuntime'\)/, 'Cloud module must be dynamically imported')
assert.ok(!entry.includes("import { initializeApp"), 'Firebase SDK must be lazy-loaded')
assert.match(runtime, /from ['"]firebase\/auth['"]/, 'Firebase authentication missing')
assert.match(runtime, /runTransaction/, 'Transaction-based merge must remain')
assert.ok(existsSync('src/progressMerge.ts'))
console.log('Firebase SDK lazy-loading boundary verified')
