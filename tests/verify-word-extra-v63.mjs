import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code = readFileSync(new URL('../src/levelData.ts', import.meta.url), 'utf8')
assert.match(code, /const original = makeQuestions\(items, language, level\)/)
assert.match(code, /return \[\.\.\.original, \{\.\.\.extra, kind: 'word'/)
assert.match(code, /if \(!wordItem\) return original/)
assert.match(code, /if \(pictureClues\[item\.proverb\]\) kind = 'picture'/)
assert.match(code, /wordClues: wordClues\[correctText\]/)
console.log('Standalone word question is appended; original five and picture puzzles retained')
