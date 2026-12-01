// Runs against the CURRENT src/levelData.ts; no stale /tmp build required.
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const source = readFileSync(new URL('../src/levelData.ts', import.meta.url), 'utf8')
const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
const data = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
const { allProverbs, bankForLanguage, levelCount, questionsForLevel, dailyQuestions, reviewQuestions } = data
const assert = (ok, message) => { if (!ok) throw Error(message) }
const normalize = text => text.normalize('NFKC').toLocaleLowerCase().replace(/[\s၊။,.'’“”‘’!?-]+/g, '')
const keys = allProverbs.map(entry => normalize(entry.proverb))
const collisions = keys.filter((key, i) => keys.indexOf(key) !== i)
if (collisions.length) console.warn(`EDITORIAL WARNING: ${collisions.length} normalized duplicates/variants; see content audit.`)
const kinds = new Set()
for (const lang of ['my', 'en', 'both']) {
  const bank = bankForLanguage(lang)
  const seen = new Set()
  for (let level = 1; level <= levelCount(lang); level++) {
    const questions = questionsForLevel(level, lang)
    assert(questions.length === 5, `${lang} level ${level}: expected 5 questions`)
    assert(JSON.stringify(questions) === JSON.stringify(questionsForLevel(level, lang)), `${lang} level ${level}: not deterministic`)
    for (const q of questions) {
      assert(!seen.has(q.proverb), `${lang} level ${level}: repeated ${q.proverb}`)
      seen.add(q.proverb)
      assert(q.answers.length === 4 && new Set(q.answers).size === 4, `Invalid choices for ${q.proverb}`)
      assert(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4, `Invalid correct index: ${q.proverb}`)
      assert(q.answers[q.correct]?.trim(), `Empty correct answer: ${q.proverb}`)
      assert(q.prompt?.trim() && q.explanation?.trim(), `Missing question text: ${q.proverb}`)
      assert(['meaning', 'proverb', 'finish', 'begin', 'picture'].includes(q.kind), `Unknown kind: ${q.kind}`)
      if (q.kind === 'picture') assert(q.clues?.length === 2 && q.clues.every(Boolean), `Missing picture clues: ${q.proverb}`)
      kinds.add(q.kind)
    }
  }
  for (const date of ['2026-12-01', '2026-12-02', '2027-01-01']) {
    const daily = dailyQuestions(lang, date)
    assert(daily.length === 5, `${lang} daily ${date}: expected 5 questions`)
    assert(JSON.stringify(daily) === JSON.stringify(dailyQuestions(lang, date)), 'Daily questions changed on repeat')
    assert(new Set(daily.map(q => q.proverb)).size === 5, 'Daily questions repeated a proverb')
  }
  const review = reviewQuestions(bank.slice(0, 8).map(x => x.proverb), lang)
  assert(review.length > 0 && review.length <= 10, `${lang}: invalid review count`)
  for (const q of review) assert(q.answers.length === 4 && new Set(q.answers).size === 4, `Invalid review choices: ${q.proverb}`)
  console.log(`PASS ${lang}: ${bank.length} proverbs, ${levelCount(lang)} journey levels, daily/review`)
}
console.log(`PASS: ${allProverbs.length} entries; question types exercised: ${[...kinds].sort().join(', ')}`)
