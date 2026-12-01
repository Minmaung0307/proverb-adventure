import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source = readFileSync('src/levelData.ts','utf8');
const output = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(output.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error).length||0,0);
const mod={exports:{}};
new Function('module','exports','require',output.outputText)(mod,mod.exports,()=>{throw Error('Unexpected import')});
const m=mod.exports;
const norm=s=>s.normalize('NFC').trim().toLocaleLowerCase();
const answerKey=s=>s.normalize('NFC').toLocaleLowerCase().replace(/[\s\u200b\u200c\u200d၊။,.'’‘“”"!?;:–—-]+/g,'');
assert.equal(m.allProverbs.length,435);
assert.equal(new Set(m.allProverbs.map(e=>norm(e.proverb))).size,435);
const keys=new Set(m.allProverbs.map(e=>e.proverb));
for(const key of Object.keys(m.pictureClues)) assert(keys.has(key),`orphan picture clue: ${key}`);
for(const key of Object.keys(m.contextualLearningExamples)) assert(keys.has(key),`orphan learning example: ${key}`);
const coveredClues=new Set();
for(const lang of ['my','en','both']){
 const seen=new Set();
 for(let lvl=1;lvl<=m.levelCount(lang);lvl++){
  const qs=m.questionsForLevel(lvl,lang);
  assert.equal(qs.length,5);
  for(const q of qs){
   assert(!seen.has(q.proverb),`duplicate journey proverb: ${q.proverb}`);
   seen.add(q.proverb);
   assert.equal(q.answers.length,4);
   assert.equal(new Set(q.answers.map(answerKey)).size,4,`duplicate choices: ${q.proverb}`);
   assert(q.correct>=0 && q.correct<4);
   assert(q.answers[q.correct]);
   if(m.pictureClues[q.proverb]){
    assert.equal(q.kind,'picture',`picture clue unused: ${q.proverb}`);
    assert.deepEqual(q.clues,m.pictureClues[q.proverb]);
    coveredClues.add(q.proverb);
   }
   if(lang==='both' && ['proverb','picture','finish','begin'].includes(q.kind)){
    assert(q.answers.every(a=>/^[A-Za-z]/.test(a.trim()) === /^[A-Za-z]/.test(q.answers[q.correct].trim())),`script giveaway: ${q.proverb}`);
   }
   assert(q.explanation.length>q.proverb.length);
  }
 }
 for(let day=1;day<=365;day++){
  const date=new Date(Date.UTC(2026,0,day)).toISOString().slice(0,10);
  const a=m.dailyQuestions(lang,date), b=m.dailyQuestions(lang,date);
  assert.deepEqual(a,b,`unstable daily: ${lang} ${date}`);
  assert.equal(a.length,5);
  assert.equal(new Set(a.map(q=>q.proverb)).size,5);
  for(const q of a) assert.equal(new Set(q.answers.map(answerKey)).size,4);
 }
 const sample=m.bankForLanguage(lang).slice(0,10).map(e=>e.proverb);
 assert.equal(m.reviewQuestions(sample,lang).length,10);
 console.log(`PASS ${lang}: ${seen.size} journey questions + 365 daily dates`);
}
const used=new Set([...Array(m.levelCount('both'))].flatMap((_,i)=>m.questionsForLevel(i+1,'both').map(q=>q.proverb)));
const uncovered=[...Object.keys(m.pictureClues)].filter(k=>used.has(k)&&!coveredClues.has(k));
assert.deepEqual(uncovered,[]);
console.log(`PASS ${coveredClues.size} reachable picture clues; ${m.allProverbs.length} unique proverbs`);
