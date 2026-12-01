import fs from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
const file = fs.readFileSync('src/levelData.ts', 'utf8');
const js = ts.transpileModule(file, {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const game = await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const {allProverbs,bankForLanguage,levelCount,questionsForLevel,dailyQuestions,reviewQuestions,learningExamples} = game;
for (const language of ['my','en','both']) {
 const bank = bankForLanguage(language);
 assert.equal(new Set(bank.map(x=>x.proverb)).size,bank.length);
 const seen = new Set();
 for(let n=1;n<=levelCount(language);n++) {
  const questions=questionsForLevel(n,language);
  assert.equal(questions.length,5);
  for(const q of questions) {
   assert(!seen.has(q.proverb),`Repeated journey proverb: ${q.proverb}`); seen.add(q.proverb);
   assert.equal(q.answers.length,4,`Need 4 answers for ${q.proverb}`);
   assert.equal(new Set(q.answers).size,4,`Repeated answer for ${q.proverb}`);
   assert(q.correct>=0&&q.correct<4);
   assert(q.answers[q.correct]);
   if(q.kind==='picture') assert.equal(q.clues?.length,2);
  }
 }
 const today=dailyQuestions(language,'2026-12-01');
 assert.equal(today.length,5);
 assert.deepEqual(today,dailyQuestions(language,'2026-12-01'));
 const review=reviewQuestions(bank.slice(0,8).map(x=>x.proverb),language);
 assert.equal(review.length,8);
 console.log(`${language}: ${bank.length} proverbs, ${levelCount(language)} journey levels PASS`);
}
for(const key of Object.keys(learningExamples)) assert(allProverbs.some(e=>e.proverb===key),`Orphan example: ${key}`);
console.log(`Learning examples: ${Object.keys(learningExamples).length}; total: ${allProverbs.length}; PASS`);
