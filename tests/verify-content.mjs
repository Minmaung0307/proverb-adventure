// Run from project root: node tests/verify-content.mjs
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const source = readFileSync('src/levelData.ts', 'utf8')
// Static editorial check of single-line entries, supports single and double quoted proverbs.
const rows = [...source.matchAll(/\bproverb\s*:\s*(?:'([^'\n]+)'|"([^"\n]+)")\s*,\s*meaning\s*:/g)].map(match => (match[1] || match[2]).trim())
const normalized = rows.map(text => text.toLocaleLowerCase())
const counts = new Map()
for (const text of normalized) counts.set(text, (counts.get(text) || 0) + 1)
const duplicates = [...counts].filter(([, n]) => n > 1)
const unique = [...counts.keys()]
const my = unique.filter(text => !/^[a-z]/i.test(text)).length
const en = unique.length - my
assert.ok(unique.length >= 300, `Expected 300+ unique proverbs, got ${unique.length}`)
assert.ok(source.includes('new Map(rawProverbs.map'), 'Missing runtime de-duplication')
console.log(`Editorial check: ${rows.length} source entries; ${unique.length} unique (${my} Myanmar, ${en} English).`)
if (duplicates.length) console.log(`Existing repeated source entries (${duplicates.length}) are de-duplicated at runtime: ${duplicates.map(([p,n])=>`${p} ×${n}`).join('; ')}`)
console.log('NOTE: automated checks cannot verify linguistic accuracy or regional spelling variants.')
