import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const app = readFileSync('src/App.tsx','utf8')
const cloud = readFileSync('src/cloudSyncRuntime.ts','utf8')
assert.doesNotMatch(app, /window\.location\.reload\(\)/, 'Cloud sync must never refresh active gameplay')
assert.match(app, /proverb-cloud-hydrated/, 'Account changes must hydrate React progress')
assert.match(app, /Math\.max\(progress\.level,disk\.level\)/, 'Local progress must not be downgraded')
assert.match(app, /screen==='game'&&q&&/, 'Quiz must not crash when a question is unavailable')
assert.match(cloud, /mergeProgress\(cached \? JSON\.parse\(cached\)/, 'Account switch must merge browser progress')
assert.match(app, /word-clues/, 'Word clue UI must be preserved')
console.log('Stability regression checks passed: no automatic reload, monotonic level, guarded question, word clues intact')
