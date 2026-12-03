import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
const source=fs.readFileSync(new URL('../src/proverbMatches.ts',import.meta.url),'utf8')
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {proverbMatches}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
assert.equal(proverbMatches.length,50)
for(const q of proverbMatches){assert.equal(q.answers.length,4);assert.equal(new Set(q.answers).size,4);assert.ok(q.correct>=0&&q.correct<4);assert.ok(q.explanation.length>10)}
const app=fs.readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')
assert.match(app,/unlockedCharacters\.includes\(id\)\|\|progress\.coins<cost/)
console.log('v70: 50 match questions and repeat-purchase guard passed')
