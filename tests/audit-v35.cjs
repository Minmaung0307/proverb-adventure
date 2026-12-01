const fs=require('fs');const ts=require('typescript');const assert=require('assert/strict');
function load(path){const r=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});const m={exports:{}};new Function('module','exports','require',r.outputText)(m,m.exports,require);return m.exports}
const v35=load('src/levelData.ts');const v34=load('tests/baseline-v34.ts');
const old=v34.allProverbs.map(e=>e.proverb),now=v35.allProverbs.map(e=>e.proverb);
assert.deepEqual(now.slice(0,old.length),old,'Existing entries changed position');
const normalize=s=>s.normalize('NFC').trim().toLocaleLowerCase();
const oldSet=new Set(old.map(normalize));
const candidates=[...v35.v35MyanmarCandidates,...v35.v35EnglishCandidates];
const lines=['language,proverb,status,meaning'];let added=0;
for(const e of candidates){const isNew=!oldSet.has(normalize(e.proverb));if(isNew)added++;const cells=[/^[A-Za-z]/.test(e.proverb)?'en':'my',e.proverb,isNew?'NEW':'EXISTING',e.meaning];lines.push(cells.map(s=>'"'+s.replaceAll('"','""')+'"').join(','))}
fs.writeFileSync('docs/candidate-review-v35.csv',lines.join('\n')+'\n');
assert.equal(now.length,435);assert.equal(added,17);console.log(`PASS preserved ${old.length} old entries; ${added} newly unique of ${candidates.length} candidates; ${now.length} total`)
