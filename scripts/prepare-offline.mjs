import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
const dist = resolve(import.meta.dirname, '../dist')
const assetDir = join(dist, 'assets')
const assets = readdirSync(assetDir).filter(name => /\.(?:js|css|webp|png|svg)$/.test(name)).map(name => `/assets/${name}`)
const clues = readdirSync(join(dist, 'proverb-clues')).filter(name => name.endsWith('.svg')).map(name => `/proverb-clues/${name}`)
const swPath = join(dist, 'sw.js')
const sw = readFileSync(swPath, 'utf8')
const list = [...assets, ...clues]
const marker = '/*__PRECACHE_ASSETS__*/'
if (!sw.includes(marker)) throw new Error('Offline precache marker missing in public/sw.js')
const buildId = createHash('sha256').update(list.join('\n')).update(readFileSync(join(dist, 'index.html'))).digest('hex').slice(0, 12)
writeFileSync(swPath, sw.replace(marker, JSON.stringify(list)).replace('/*__BUILD_ID__*/', buildId))
console.log(`Offline: precaching ${list.length} built assets and picture clues`)
