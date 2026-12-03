import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/levelData.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const { allProverbs, pictureClues } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
const normalize = text => text.normalize('NFC').toLocaleLowerCase().replace(/[\u200b-\u200d]/g, '').replace(/[\s၊။,.'’‘“”"!?;:–—-]+/g, '')
const variants = new Map()
for (const entry of allProverbs) {
  assert.ok(entry.proverb.trim(), 'Blank proverb')
  assert.ok(entry.meaning.trim(), `Blank meaning for ${entry.proverb}`)
  assert.ok(entry.emoji.trim(), `Missing emoji for ${entry.proverb}`)
  const key = normalize(entry.proverb)
  variants.set(key, [...(variants.get(key) ?? []), entry.proverb])
}
const collisions = [...variants.values()].filter(group => group.length > 1)
// Known editorial variants are preserved to avoid shifting saved level positions.
// A new variant requires an explicit review instead of silently changing gameplay.
assert.equal(collisions.length, 6, `Normalized-text variant count changed; review before release: ${JSON.stringify(collisions)}`)
assert.equal(allProverbs.length, 504, 'Proverb count changed; check saved level ordering before release')
assert.equal(Object.keys(pictureClues).length, 35)
console.log(`Editorial audit: ${allProverbs.length} entries, ${collisions.length} known text-variant pairs, ${Object.keys(pictureClues).length} picture puzzles`)
for (const group of collisions) console.log(`REVIEW: ${group.join(' | ')}`)
