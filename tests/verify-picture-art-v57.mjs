import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import ts from 'typescript'
const source=readFileSync(new URL('../src/levelData.ts',import.meta.url),'utf8')
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {pictureClues}=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')
const artwork=new Map([...app.matchAll(/'([^']+)': '(\/proverb-clues\/[^']+\.svg)'/g)].map(m=>[m[1],m[2]]))
const symbols=new Set(Object.values(pictureClues).flat())
for(const symbol of symbols){
 const path=artwork.get(symbol)
 assert.ok(path,`Missing illustration mapping for ${symbol}`)
 const local=new URL(`../public${path}`,import.meta.url)
 assert.ok(existsSync(local),`Missing asset for ${symbol}: ${path}`)
 const svg=readFileSync(local,'utf8')
 assert.match(svg,/<svg /)
 assert.match(svg,/<path|<circle|<rect|<line|<polyline|<polygon|<ellipse/)
}
console.log(`${symbols.size} unique picture clue symbols have local SVG artwork across ${Object.keys(pictureClues).length} puzzles`)
