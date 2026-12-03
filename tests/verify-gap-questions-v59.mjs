import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'
const source=readFileSync(new URL('../src/levelData.ts',import.meta.url),'utf8')
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {questionsForLevel,levelCount}=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
for(const mode of ['my','en','both']){
 let count=0,forward=0,reverse=0
 for(let level=1;level<=levelCount(mode);level++){
  for(const q of questionsForLevel(level,mode)){
   if(q.kind!=='finish'&&q.kind!=='begin')continue
   count++
   if(q.kind==='finish')forward++;else reverse++
   assert.match(q.prompt,/______/)
   assert.equal(q.answers.length,4)
   assert.equal(new Set(q.answers).size,4)
   assert.ok(q.answers[q.correct]?.trim())
   const [before,after]=q.prompt.split('______').map(x=>x.trim())
   const whole=q.kind==='finish'?`${before} ${q.answers[q.correct]}`:`${q.answers[q.correct]} ${after}`
   const norm=s=>s.normalize('NFC').replace(/[\s၊။,.'’‘“”"!?;:–—-]+/g,'')
   assert.equal(norm(whole),norm(q.proverb),`Incorrect split: ${q.proverb}`)
  }
 }
 assert.ok(forward>0&&reverse>0,`${mode}: both completion directions needed`)
 console.log(`${mode}: ${count} gap questions (${forward} finish / ${reverse} begin), all reconstruct original proverb`)
}
