import fs from 'node:fs';import path from 'node:path';
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/giovis',{recursive:true});
fs.copyFileSync('index.html','dist/index.html');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
let n=0;for(const f of walk('giovis-encoded')){const rel=path.relative('giovis-encoded',f).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));n++}
console.log('decoded',n);
