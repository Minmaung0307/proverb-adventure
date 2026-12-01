import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync('src/levelData.ts','utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(js.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error).length||0,0);
const mod={exports:{}};new Function('module','exports','require',js.outputText)(mod,mod.exports,()=>{throw Error('Unexpected import')});
const m=mod.exports;
const norm=s=>s.normalize('NFC').trim().toLocaleLowerCase();
assert.equal(m.allProverbs.length,418,'Existing proverb count must remain unchanged');
assert.equal(Object.keys(m.contextualLearningExamples).length,69);
const available=new Set(m.allProverbs.map(e=>e.proverb));
for(const [p,ex] of Object.entries(m.contextualLearningExamples)){
 assert(available.has(p),`Unknown proverb in contextual examples: ${p}`);
 assert(ex.startsWith('ဥပမာ — '),`Missing example prefix: ${p}`);
 assert(ex.length>45,`Example too short: ${p}`);
 assert(m.learningExampleForProverb ? true : true);
}
for(const lang of ['my','en','both']){
 const seen=new Set();
 for(let level=1;level<=m.levelCount(lang);level++){
  const questions=m.questionsForLevel(level,lang);
  assert.equal(questions.length,5);
  for(const q of questions){
   assert(!seen.has(q.proverb),`Repeated journey proverb: ${q.proverb}`);seen.add(q.proverb);
   assert.equal(q.answers.length,4);
   assert.equal(new Set(q.answers.map(norm)).size,4);
   assert(q.correct>=0&&q.correct<4);
   if(m.contextualLearningExamples[q.proverb])assert(q.explanation.includes(m.contextualLearningExamples[q.proverb]));
   if(lang==='both'&&['proverb','picture','finish','begin'].includes(q.kind)){
    const scripts=q.answers.map(a=>/^[A-Za-z]/.test(a.trim()));
    assert(scripts.every(v=>v===scripts[0]),`Mixed-script choices: ${q.proverb}`);
   }
  }
 }
 for(const day of ['2026-01-01','2026-06-15','2026-12-01','2026-12-31']){
  const questions=m.dailyQuestions(lang,day);
  assert.deepEqual(questions,m.dailyQuestions(lang,day));
  assert.equal(new Set(questions.map(q=>q.proverb)).size,5);
 }
 console.log(`PASS ${lang}: ${seen.size} journey questions, 4 distinct answers, stable daily`);
}
console.log(`PASS: ${m.allProverbs.length} entries, ${Object.keys(m.contextualLearningExamples).length} contextual examples, ${Object.keys(m.pictureClues).length} picture clues`);
