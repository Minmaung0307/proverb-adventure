import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const source = readFileSync(new URL('../src/levelData.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const { allProverbs, additionalContextExamples, exampleForProverb, questionsForLevel, levelCount } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
const known = new Map(allProverbs.map(item => [item.proverb, item]))
assert.equal(Object.keys(additionalContextExamples).length, 44)
for (const [proverb, example] of Object.entries(additionalContextExamples)) {
  assert.ok(known.has(proverb), `Missing proverb: ${proverb}`)
  assert.ok(example.length >= 30, `Example too short: ${proverb}`)
  assert.equal(exampleForProverb(proverb, known.get(proverb).meaning), example)
}
for (const mode of ['my','en','both']) {
  for (let level = 1; level <= levelCount(mode); level++) {
    for (const question of questionsForLevel(level, mode)) {
      assert.ok(question.explanation.includes(exampleForProverb(question.proverb, known.get(question.proverb).meaning)))
    }
  }
}
console.log('44 new situation-specific examples verified across all journey modes')
