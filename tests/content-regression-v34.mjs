import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync('src/levelData.ts', 'utf8');
const transpiled = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}, reportDiagnostics: true});
assert.equal(transpiled.diagnostics?.filter(d => d.category === ts.DiagnosticCategory.Error).length || 0, 0);
const module = {exports: {}};
new Function('module', 'exports', 'require', transpiled.outputText)(module, module.exports, () => {throw Error('Unexpected import')});
const m = module.exports;
const normalize = text => text.normalize('NFC').trim().toLocaleLowerCase();
assert.equal(m.allProverbs.length, 418, 'No existing journey entry may move or disappear');
assert.equal(new Set(m.allProverbs.map(e => normalize(e.proverb))).size, 418);
const available = new Set(m.allProverbs.map(e => e.proverb));
for (const [proverb, example] of Object.entries(m.contextualLearningExamples)) {
  assert(available.has(proverb), `Orphan example: ${proverb}`);
  assert(example.startsWith('ဥပမာ — '), `Malformed example: ${proverb}`);
}
for (const lang of ['my', 'en', 'both']) {
  const seen = new Set();
  for (let level = 1; level <= m.levelCount(lang); level++) {
    const questions = m.questionsForLevel(level, lang);
    assert.equal(questions.length, 5, `${lang} level ${level} length`);
    for (const q of questions) {
      assert(!seen.has(q.proverb), `Repeated journey item ${q.proverb}`);
      seen.add(q.proverb);
      assert.equal(q.answers.length, 4, `${q.proverb}: needs four choices`);
      assert.equal(new Set(q.answers.map(normalize)).size, 4, `${q.proverb}: duplicate answer`);
      assert(q.correct >= 0 && q.correct < 4);
      assert(q.explanation.includes(m.exampleForProverb(q.proverb, m.allProverbs.find(e => e.proverb === q.proverb).meaning)), `${q.proverb}: example missing from explanation`);
      if (q.kind === 'picture') assert.deepEqual(q.clues, m.pictureClues[q.proverb]);
      if (lang === 'both' && ['proverb','picture','finish','begin'].includes(q.kind)) {
        const scripts = q.answers.map(a => /^[A-Za-z]/.test(a.trim()));
        assert(scripts.every(s => s === scripts[0]), `${q.proverb}: script reveals answer`);
      }
    }
  }
  assert.deepEqual(m.questionsForLevel(0,lang), []);
  assert.deepEqual(m.questionsForLevel(m.levelCount(lang)+1,lang), []);
  for (const date of ['2026-01-01','2026-06-15','2026-12-01','2026-12-31']) {
    const daily = m.dailyQuestions(lang, date);
    assert.deepEqual(daily, m.dailyQuestions(lang, date));
    assert.equal(daily.length, 5);
    assert.equal(new Set(daily.map(q => q.proverb)).size, 5);
    for (const q of daily) assert(q.explanation.includes(m.exampleForProverb(q.proverb, m.allProverbs.find(e => e.proverb === q.proverb).meaning)));
  }
  const sample = m.bankForLanguage(lang).slice(0, 10).map(e => e.proverb);
  const review = m.reviewQuestions(sample,lang);
  assert.equal(review.length, 10);
  for (const q of review) assert(q.explanation.includes(m.exampleForProverb(q.proverb, m.allProverbs.find(e => e.proverb === q.proverb).meaning)));
  console.log(`PASS ${lang}: ${seen.size} journey questions; review and daily explanations`);
}
console.log(`PASS: ${m.allProverbs.length} proverbs; ${Object.keys(m.contextualLearningExamples).length} contextual examples; ${Object.keys(m.pictureClues).length} picture clues`);
