import fs from 'node:fs';import path from 'node:path';
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/giovis',{recursive:true});
fs.copyFileSync('index.html','dist/index.html');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk('giovis-encoded');let n=0;const done=new Set();
for(const f of files){
 const m=f.match(/^(.*\.b64)\.part(\d+)$/);
 if(m){ if(done.has(m[1]))continue; done.add(m[1]);
  const parts=files.filter(x=>x.startsWith(m[1]+'.part')).sort((a,b)=>+a.split('.part')[1]-+b.split('.part')[1]);
  const rel=path.relative('giovis-encoded',m[1]).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,Buffer.from(parts.map(p=>fs.readFileSync(p,'utf8')).join(''),'base64'));n++;continue;}
 const rel=path.relative('giovis-encoded',f).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));n++;}
console.log('decoded',n);
