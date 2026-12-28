// Compare the deployed asset set without printing any credentials or student data.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { createHash } from 'node:crypto';
import { blake3 } from '@noble/hashes/blake3';
import assert from 'node:assert/strict';
const walk = dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
const files = walk('dist').map(f=>f.slice(5)).filter(f=>f!=='.assetsignore'&&f!=='_headers'&&f!=='_redirects').sort();
assert.equal(files.length,575);
const sw=readFileSync('dist/sw.js','utf8').replace(/const CACHE_VERSION='[^']+';/,"const CACHE_VERSION='my7tdstj';");
writeFileSync('dist/sw.js',sw);
const rows = files.map(file=>{
  const data=readFileSync('dist/'+file);
  const hash=Buffer.from(blake3(Buffer.from(data.toString('base64')+extname(file).slice(1)))).toString('hex').slice(0,32);
  assert.ok(data.length<=25*1024*1024);
  if(['src/map-villain-patrol.js','src/map-encounters.js','sw.js','src/glass-garden.css','src/reward-cards.css','src/reward-cards.js'].includes(file)) console.log('CHECK',file,createHash('sha256').update(data).digest('hex'));
  return [file,hash,data.length];
});
for(let j=0;j<rows.length;j+=35) console.log('ASSETLIST',JSON.stringify(rows.slice(j,j+35)));
console.log('SHELL',JSON.stringify(sw.match(/const APP_SHELL=(\[[^\n]+?\]);/)?.[1]?.length));
