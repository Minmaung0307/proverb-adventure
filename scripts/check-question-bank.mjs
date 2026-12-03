// Run: node scripts/check-question-bank.mjs (after `npm run build` is not required).
// Compile the standalone data module with: tsc --target ES2020 --module commonjs --outDir /tmp/proverb-bank-test src/levelData.ts
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
const require = createRequire(import.meta.url)
const path = resolve(process.argv[2] || '/tmp/proverb-bank-test/levelData.js')
if (!existsSync(path)) throw new Error(`Compile src/levelData.ts first; missing ${path}`)
const { allProverbs, bankForLanguage, levelCount, questionsForLevel, dailyQuestions, reviewQuestions } = require(path)
const normalized = allProverbs.map(x => x.proverb.trim().toLocaleLowerCase())
if (new Set(normalized).size !== normalized.length) throw new Error('Duplicate proverbs')
for (const lang of ['my','en','both']) {
 const bank = bankForLanguage(lang)
 const seen = new Set()
 for (let level=1; level<=levelCount(lang); level++) {
  const questions = questionsForLevel(level,lang)
  if (questions.length!==5) throw new Error(`Wrong question count: ${lang} ${level}`)
  for (const q of questions) {
   if (seen.has(q.proverb)) throw new Error(`Repeated journey proverb: ${q.proverb}`)
   seen.add(q.proverb)
   if (q.answers.length!==4 || new Set(q.answers).size!==4 || !q.answers[q.correct]) throw new Error(`Invalid choices: ${q.proverb}`)
  }
 }
 for (const q of [...dailyQuestions(lang,'2026-12-01'),...reviewQuestions(bank.slice(0,8).map(x=>x.proverb),lang)]) {
  if(q.answers.length!==4 || new Set(q.answers).size!==4 || !q.answers[q.correct]) throw new Error(`Invalid practice choices: ${q.proverb}`)
 }
 console.log(`${lang}: ${bank.length} proverbs, ${levelCount(lang)} levels OK`)
}
console.log(`PASS: ${allProverbs.length} unique proverbs; journey, daily and review choices`)
