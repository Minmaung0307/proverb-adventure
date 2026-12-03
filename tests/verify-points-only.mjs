import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

// Points are earned by playing, never spent on cosmetic items.
assert.match(app, /Points/)
assert.match(app, /coins:p\.coins\+reward/)
assert.match(app, /coins:p\.coins\+5/)
assert.match(app, /selectTheme/)
assert.match(app, /setShopTheme\(id\)/)
assert.match(app, /Theme ရွေးချယ်ရန် \(အခမဲ့\)/)
assert.match(app, /ဇာတ်ကောင်ရွေးရန်/)
assert.doesNotMatch(app, /const recordPurchase\s*=/)
assert.doesNotMatch(app, /const buyTheme\s*=/)
assert.doesNotMatch(app, /const buyCharacter\s*=/)
assert.doesNotMatch(app, /const buyHint\s*=/)
assert.equal(pkg.scripts['test:wallet'], 'node tests/verify-points-only.mjs')
console.log('Points-only scoring and free theme/character selection verified')
