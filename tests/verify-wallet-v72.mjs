import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
const source=fs.readFileSync(new URL('../src/progressMerge.ts',import.meta.url),'utf8')
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {mergeProgress}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const credits='proverb-hint-credits-v1', uses='proverb-hint-uses-v1'
const old={[credits]:'2'}
const used={[credits]:'1',[uses]:JSON.stringify(['hint-use-1'])}
const twice={[credits]:'0',[uses]:JSON.stringify(['hint-use-1','hint-use-2'])}
for (const [a,b,want] of [[old,used,'1'],[used,old,'1'],[used,twice,'0'],[twice,old,'0']]) {
 const merged=mergeProgress(a,b)
 assert.equal(merged[credits],want)
 assert.equal(mergeProgress(merged,merged)[credits],want)
}
const twoDevices=mergeProgress({[credits]:'1',[uses]:'["a"]'},{[credits]:'1',[uses]:'["b"]'})
assert.equal(twoDevices[credits],'0')
assert.equal(JSON.parse(twoDevices[uses]).length,2)
console.log('Hint consumption merge regression passed')
