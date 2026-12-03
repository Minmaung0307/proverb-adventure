import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const src=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')
const purchase=src.slice(src.indexOf(' const recordPurchase='),src.indexOf(' const buyTheme='))
assert.ok(purchase.includes('localStorage.setItem(key,JSON.stringify({...saved,coins:balance-cost}))'))
assert.ok(purchase.indexOf('localStorage.setItem(key,')<purchase.indexOf('localStorage.setItem(PURCHASE_KEY,'))
assert.ok(purchase.indexOf('localStorage.setItem(PURCHASE_KEY,')<purchase.indexOf('setProgress('))
assert.ok(src.includes("localStorage.setItem('proverb-hint-credits-v1',String(next))"))
console.log('Shop transaction persistence ordering verified')
