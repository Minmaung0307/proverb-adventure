import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const level = readFileSync(new URL('../src/levelData.ts',import.meta.url),'utf8')
const app = readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')
assert.match(level,/export const wordClues:/)
assert.match(level,/\['meaning','finish','picture','begin','proverb'\]/, 'Original five question formats must remain')
assert.match(level,/if \(pictureClues\[item.proverb\]\) kind = 'picture'/, 'Picture puzzles must remain primary')
assert.match(app,/word-clue-toggle/, 'Word clue switch must be present')
assert.match(app,/word-clues/, 'Word clue cards must render')
assert.match(level,/"ကြက်ကန်း ဆန်အိုးတိုး": \["ကြက်", "ဆန်"\]/)
assert.match(level,/"ဝါးလုံးခေါင်းထဲ လသာ": \["ဝါးလုံး", "လမင်း"\]/)
console.log('Word clues and original five puzzle types verified; picture clues retained')
