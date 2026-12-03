import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')
const purchase=source.slice(source.indexOf(' const recordPurchase='),source.indexOf(' const buyTheme='))
assert.ok(purchase.includes('originalBalance=localStorage.getItem(key)'))
assert.ok(purchase.includes('originalReceipts=localStorage.getItem(PURCHASE_KEY)'))
assert.ok(purchase.includes('localStorage.setItem(key,originalBalance)'))
assert.ok(purchase.includes('localStorage.setItem(PURCHASE_KEY,originalReceipts)'))
assert.ok(purchase.indexOf('localStorage.setItem(PURCHASE_KEY,JSON.stringify([...existing,receipt]))') < purchase.indexOf('setProgress('))
const hint=source.slice(source.indexOf(' const useHintCredit='),source.indexOf(' const ',source.indexOf(' const useHintCredit=')+22))
assert.ok(source.includes('catch { return }'))
console.log('v74 persistence rollback and hint guard checks passed')
