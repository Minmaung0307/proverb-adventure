import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const audio=readFileSync(new URL('../src/gameAudio.ts',import.meta.url),'utf8')
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')
const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'))
assert.match(audio,/export function unlockGameAudio/)
assert.match(audio,/ctx\.resume\(\)/)
assert.match(app,/addEventListener\('pointerdown',unlock/)
assert.match(app,/addEventListener\('keydown',unlock/)
assert.match(app,/unlockGameAudio/)
assert.equal((pkg.scripts['test:all'].match(/npm run test:wallet/g)||[]).length,1)
assert.ok(readFileSync(new URL('./verify-points-only.mjs',import.meta.url),'utf8').length>0)
console.log('Audio unlock wiring and points-only test inclusion verified')
