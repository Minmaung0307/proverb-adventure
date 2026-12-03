import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const entry = readFileSync(new URL('../src/cloudSync.ts', import.meta.url), 'utf8')
const watch = entry.slice(entry.indexOf('export function watchAccount('), entry.indexOf('export async function googleLogin()'))
assert.match(watch, /window.addEventListener\('online', onOnline\)/)
assert.match(watch, /window.removeEventListener\('online', onOnline\)/)
assert.match(watch, /runtime\(\)\.then/)
assert.doesNotMatch(watch, /catch\([^)]*\)\s*=>\s*\{[^}]*callback\(null\)/s, 'Transient SDK failure must not sign out player')
console.log('Auth recovery: retry on reconnect; no false guest sign-out after SDK load failure')
