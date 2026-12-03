// Runtime content regression: node tests/verify-content.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const source = readFileSync(new URL('../src/levelData.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText
const data = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
const {allProverbs, bankForLanguage, levelCount, questionsForLevel, dailyQuestions, pictureClues, QUESTIONS_PER_LEVEL} = data
assert.equal(QUESTIONS_PER_LEVEL, 5)
assert.ok(allProverbs.length >= 400, 'Content bank unexpectedly shrank')
const norm = s => s.normalize('NFC').toLocaleLowerCase().replace(/[\u200b-\u200d]/g,'').replace(/[\s၊။,.'’‘“”"!?;:–—-]+/g,'')
for (const mode of ['my','en','both']) {
 const bank = bankForLanguage(mode)
 assert.equal(levelCount(mode), Math.ceil(bank.length / QUESTIONS_PER_LEVEL))
 const seen = new Set()
 for(let level=1;level<=levelCount(mode);level++) {
  const qs=questionsForLevel(level,mode)
  const baseCount = Math.min(QUESTIONS_PER_LEVEL, bank.length - (level-1)*QUESTIONS_PER_LEVEL)
  assert.ok(qs.length === baseCount || qs.length === baseCount + 1, `${mode} level ${level}: expected ${baseCount} or ${baseCount+1} questions`)
  const base = qs.slice(0, baseCount)
  assert.deepEqual(base.map(q=>q.proverb), bank.slice((level-1)*QUESTIONS_PER_LEVEL, level*QUESTIONS_PER_LEVEL).map(item=>item.proverb), `${mode} level ${level}: original questions changed`)
  if (qs.length === baseCount+1) {
   const extra = qs[baseCount]
   assert.equal(extra.kind, 'word', `${mode} level ${level}: extra question must be Word Clue`)
   assert.ok(base.some(q=>q.proverb===extra.proverb), `${mode} level ${level}: Word Clue must reuse a proverb in this level`)
   assert.equal(extra.wordClues?.length, 2, `${mode} level ${level}: Word Clue needs two hints`)
   assert.equal(extra.answers[extra.correct], extra.proverb, `${mode} level ${level}: Word Clue answer mismatch`)
  }
  for(const q of qs){
   if (seen.has(q.proverb)) assert.ok(q.kind==='word' && qs.length===baseCount+1 && q===qs[baseCount], `Journey repeated unexpectedly: ${q.proverb}`)
   else seen.add(q.proverb)
   assert.equal(q.answers.length,4,`${mode}: ${q.proverb}`)
   assert.equal(new Set(q.answers.map(norm)).size,4,`Duplicate answer: ${q.proverb}`)
   assert.ok(q.correct>=0 && q.correct<4)
   assert.ok(q.answers[q.correct]?.length>0)
   assert.ok(q.explanation.includes(q.proverb))
   if(q.kind==='picture') assert.deepEqual(q.clues,pictureClues[q.proverb])
  }
 }
 assert.equal(seen.size,bank.length,`${mode}: some proverbs are unreachable in Journey`)
 for(let day=1;day<=365;day++) {
  const date = new Date(Date.UTC(2026,0,day)).toISOString().slice(0,10)
  const first=dailyQuestions(mode,date), second=dailyQuestions(mode,date)
  assert.deepEqual(first,second,`Daily challenge unstable ${mode} ${date}`)
  assert.equal(first.length,5)
  for(const q of first) assert.equal(new Set(q.answers.map(norm)).size,4)
 }
 console.log(`${mode}: ${bank.length} proverbs, ${levelCount(mode)} levels, 365 daily challenges OK`)
}
const sourceKeys = new Set(allProverbs.map(x=>x.proverb))
for(const [name,clues] of Object.entries(pictureClues)) {
 assert.ok(sourceKeys.has(name),`Picture clue has no matching proverb: ${name}`)
 assert.equal(clues.length,2)
 assert.notEqual(clues[0],clues[1])
}
console.log(`${allProverbs.length} entries, ${Object.keys(pictureClues).length} picture clues verified`)
