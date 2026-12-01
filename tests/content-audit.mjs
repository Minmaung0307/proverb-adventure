// Static editorial audit. Does not claim meanings or proverb authenticity are verified.
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const file = new URL('../src/levelData.ts', import.meta.url)
const source = readFileSync(file, 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
const { allProverbs } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
const normalize = s => s.normalize('NFKC').toLocaleLowerCase().replace(/[\s၊။,.'’“”‘’!?-]+/g, '')
const groups = new Map()
for (const entry of allProverbs) {
  const key = normalize(entry.proverb)
  groups.set(key, [...(groups.get(key) ?? []), entry.proverb])
}
const variants = [...groups.values()].filter(group => group.length > 1)
const invalid = allProverbs.filter(e => !e.proverb?.trim() || !e.meaning?.trim() || !e.emoji?.trim())
const my = allProverbs.filter(e => !/^[A-Za-z]/.test(e.proverb)).length
console.log(`Runtime entries: ${allProverbs.length} (Myanmar ${my}, English ${allProverbs.length-my})`)
console.log(`Normalized duplicate groups: ${variants.length}; missing required fields: ${invalid.length}`)
for (const group of variants) console.log(`REVIEW VARIANT: ${group.join(' | ')}`)
console.log(`Remaining to 1,000: ${Math.max(0,1000-groups.size)}`)
console.log('Editorial review still needed for spellings, meanings, and whether entries are genuine proverbs.')
if (invalid.length) process.exitCode = 1
