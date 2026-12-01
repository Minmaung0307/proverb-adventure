import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
const source = readFileSync('src/levelData.ts', 'utf8');
const js = ts.transpileModule(source, { compilerOptions: {module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022} }).outputText;
const exports = {}; const mod = {exports};
new Function('module','exports','require',js)(mod,exports,()=>{throw Error('Unexpected import')});
const m = mod.exports;
const canonical = s=>s.normalize('NFC').trim().toLocaleLowerCase();
assert.equal(new Set(m.allProverbs.map(e=>canonical(e.proverb))).size,m.allProverbs.length);
for (const lang of ['my','en','both']) {
 const bank=m.bankForLanguage(lang); const seen=new Set();
 for(let level=1;level<=m.levelCount(lang);level++){
  const questions=m.questionsForLevel(level,lang); assert.equal(questions.length,5);
  for(const q of questions){
   assert.equal(q.answers.length,4,`${lang} level ${level}`);
   assert.equal(new Set(q.answers.map(canonical)).size,4,`${lang} level ${level} duplicate choices`);
   assert(q.correct>=0 && q.correct<4);
   assert(!seen.has(q.proverb),`${lang} repeated proverb ${q.proverb}`);seen.add(q.proverb);
   if(q.kind==='picture') assert(q.clues?.length===2);
  }
 }
 assert.equal(seen.size,m.levelCount(lang)*5);
 assert.equal(m.questionsForLevel(0,lang).length,0);
 assert.equal(m.questionsForLevel(m.levelCount(lang)+1,lang).length,0);
 for(let level=1;level<=m.levelCount(lang);level++){assert.deepEqual(m.questionsForLevel(level,lang),m.questionsForLevel(level,lang),`unstable ${lang} level ${level}`)}
 const daily=m.dailyQuestions(lang,'2026-12-01');assert.deepEqual(daily,m.dailyQuestions(lang,'2026-12-01'));
 console.log(`${lang}: ${bank.length} entries, ${m.levelCount(lang)} levels, daily stable`);
}
for(const [p,clues] of Object.entries(m.pictureClues)){assert(m.allProverbs.some(e=>e.proverb===p),`orphan clue: ${p}`);assert.equal(clues.length,2)}
console.log(`PASS: ${m.allProverbs.length} unique proverbs, ${Object.keys(m.learningExamples).length} learning examples, ${Object.keys(m.pictureClues).length} picture clues`);

for(const lang of ['my','en','both']) {
 const bank=m.bankForLanguage(lang);
 for(const item of bank.slice(0,30)) {
  const q=m.makeQuestions([item],lang,13)[0];
  assert(q.answers[q.correct],`missing answer ${item.proverb}`);
  assert.equal(new Set(q.answers.map(canonical)).size,4);
 }
}
console.log('PASS: deterministic questions, valid boundaries, distinct answers');
