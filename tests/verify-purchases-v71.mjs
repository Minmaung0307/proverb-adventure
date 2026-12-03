import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
const source=fs.readFileSync(new URL('../src/progressMerge.ts',import.meta.url),'utf8')
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {mergeProgress}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const key='proverb-progress-v3-both', ledger='proverb-shop-purchases-v1'
const r1={id:'device-a',language:key,cost:80,item:'theme:forest'}
const r2={id:'device-b',language:key,cost:20,item:'hint'}
const old={[key]:JSON.stringify({level:9,coins:470})}
const spentA={[key]:JSON.stringify({level:10,coins:390}),[ledger]:JSON.stringify([r1])}
const spentB={[key]:JSON.stringify({level:9,coins:450}),[ledger]:JSON.stringify([r2])}
for(const [a,b,coins] of [[old,spentA,390],[spentA,spentB,370],[spentB,spentA,370]]){
 const merged=mergeProgress(a,b)
 assert.equal(JSON.parse(merged[key]).coins,coins)
 assert.equal(JSON.parse(merged[key]).level,10===JSON.parse(a[key]).level||10===JSON.parse(b[key]).level?10:9)
}
console.log('Purchase receipt merge checks passed')
