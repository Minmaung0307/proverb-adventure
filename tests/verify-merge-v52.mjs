import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
const source = fs.readFileSync(new URL('../src/progressMerge.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const { mergeProgress } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))
const cloud = {
 'proverb-progress-v3-en': JSON.stringify({level:8,coins:20}),
 'proverb-daily-v1': JSON.stringify({'2026-12-01-en':4}),
 'proverb-seen-v2': JSON.stringify(['A']),
}
const device = {
 'proverb-progress-v3-en': JSON.stringify({level:6,coins:30}),
 'proverb-progress-v3-my': JSON.stringify({level:3,coins:7}),
 'proverb-daily-v1': JSON.stringify({'2026-12-01-en':3,'2026-12-02-en':5}),
 'proverb-seen-v2': JSON.stringify(['B']),
}
for (const merged of [mergeProgress(cloud,device),mergeProgress(device,cloud)]) {
 assert.deepEqual(JSON.parse(merged['proverb-progress-v3-en']), {level:8,coins:30})
 assert.equal(JSON.parse(merged['proverb-progress-v3-my']).level,3)
 assert.equal(JSON.parse(merged['proverb-daily-v1'])['2026-12-01-en'],4)
 assert.equal(JSON.parse(merged['proverb-daily-v1'])['2026-12-02-en'],5)
 assert.deepEqual(new Set(JSON.parse(merged['proverb-seen-v2'])),new Set(['A','B']))
}
console.log('Automatic progress merge checks passed')
