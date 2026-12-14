import fs from 'node:fs';import path from 'node:path';
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/giovis',{recursive:true});
fs.copyFileSync('index.html','dist/index.html');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
// Le descrizioni originali restano integrali e interne: i link a giovis.com
// (e i vecchi file:///…/giovis.com/…) puntano alle copie /giovis/ di questo
// sito, e ogni pagina viene stilizzata come Sentieri della Penisola
// (carta, inchiostro, Fraunces/Newsreader, barra superiore e footer),
// senza riscrivere il testo originale di Giovanni Visetti.
// Iniezioni solo ASCII/entita': le pagine originali sono windows-1252.
const HEAD=`<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,900&family=Newsreader:ital,opsz@0,6..72;1,6..72&family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet">
<style id="sp-style">
:root{--paper:#f4ecd9;--ink:#1d2b23;--sea:#14586b;--rust:#b3402a;--olive:#5c6b35;--line:#d8c9a3;--card:#fbf6e9}
*{box-sizing:border-box}
html{background:var(--paper)!important}
body{margin:0!important;background:var(--paper)!important;color:var(--ink)!important;font-family:Newsreader,Georgia,serif!important;font-size:18px!important;line-height:1.6!important}
body:before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.35;background:repeating-radial-gradient(circle at 85% -10%,transparent 0 46px,#c9b98a55 47px 48px),repeating-radial-gradient(circle at -10% 60%,transparent 0 60px,#c9b98a44 61px 62px)}
.sp-top{position:sticky;top:0;z-index:99;background:#f4ecd9ee!important;font-family:"Space Grotesk",sans-serif!important;backdrop-filter:blur(6px);border-bottom:2px solid var(--ink);font-family:"Space Grotesk",sans-serif;font-size:14px}
.sp-top-in{max-width:1180px;margin:auto;padding:10px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.sp-top b{font-family:Fraunces,serif;font-size:19px}
.sp-top a{color:var(--ink)!important;text-decoration:none;font-weight:700}
.sp-top a:hover{color:var(--rust)!important}
.sp-top .sp-back{margin-left:auto;color:#fff!important;background:var(--sea)!important;padding:8px 14px}
.sp-top .sp-back:hover{background:var(--rust)!important;color:#fff!important}
.sp-wrap{max-width:980px;margin:auto;padding:34px 20px 20px;position:relative;z-index:1}
.sp-head{border-bottom:3px double var(--ink);padding-bottom:20px;margin-bottom:28px}
.sp-kicker{font-family:"Space Grotesk",sans-serif!important;color:var(--rust)!important;letter-spacing:.22em!important;text-transform:uppercase;font-size:12px!important;font-weight:700}
.sp-head h1{font-family:Fraunces,serif;font-weight:900;font-size:clamp(34px,6vw,62px);line-height:1.02;margin:10px 0;color:var(--ink)}
.sp-credit{font-style:italic;opacity:.85;margin:0}
.sp-foot{max-width:980px;margin:50px auto 0;padding:26px 20px 56px;border-top:3px double var(--ink);font-size:16px;position:relative;z-index:1}
.sp-foot a{color:var(--sea)!important;font-weight:700}
body.sp-embedded .sp-top,body.sp-embedded .sp-foot{display:none}
body.sp-embedded .sp-wrap{padding-top:18px}
/* neutralizza la veste FrontPage originale, testo e foto intatti */
[class*="auto-style"],[bgcolor],table,td,th,tr,tbody,div,span,font,p,li,ul,ol,blockquote,center{
 background-color:transparent!important;color:inherit!important;
 font-family:inherit!important;font-size:inherit!important;letter-spacing:normal!important}
table{width:100%!important;max-width:100%!important;height:auto!important;border-collapse:collapse!important;margin-left:auto!important;margin-right:auto!important}
td,th{width:auto!important;height:auto!important;vertical-align:top;border-color:var(--line)!important;padding:6px 8px}
img{max-width:100%!important;height:auto!important;border:1px solid var(--line)}
iframe,embed,object,video{max-width:100%!important}
a{color:var(--sea)!important;text-decoration-color:var(--rust);text-underline-offset:3px}
a:hover{color:var(--rust)!important}
h1,h2,h3,h4{font-family:Fraunces,serif!important;color:var(--ink)!important;line-height:1.12}
hr{border:0;border-top:2px solid var(--ink);margin:26px 0}
pre{overflow-x:auto;white-space:pre-wrap;font-size:14px}
::selection{background:var(--rust);color:#fff}
@media(max-width:700px){
 body{font-size:17px!important}
 .sp-wrap{padding:22px 16px 10px}
 table,tbody,tr,td,th{display:block!important;width:100%!important}
 td,th{padding:4px 0}
 .sp-top-in{gap:10px}.sp-top .sp-hide{display:none}
}
</style>`;
const TOP=`<div class="sp-top"><div class="sp-top-in"><a href="/"><b>Sentieri della Penisola</b></a><a class="sp-hide" href="/#sentieri">Sentieri</a><a class="sp-hide" href="/#cartine">Cartine</a><a class="sp-hide" href="/#archivio">Archivio</a><a class="sp-hide" href="/#eventi">Eventi</a><a class="sp-back" href="/">&larr; Torna al sito</a></div></div>
<main class="sp-wrap"><div class="sp-head"><div class="sp-kicker">Archivio Giovis &middot; descrizione originale</div><h1 id="sp-title"></h1><p class="sp-credit">Testo originale di Giovanni Visetti, caricato dentro questo sito.</p></div>`;
const FOOT=`</main><footer class="sp-foot"><p><b>Sentieri della Penisola</b> &middot; l'archivio Giovis, riordinato.<br>Informazioni, descrizioni, cartine e foto: &copy; Giovanni Visetti. Un'idea di Michele De Angelis &middot; <a href="https://mdeangelis.me">mdeangelis.me</a></p><p><a href="/">&larr; Torna a Sentieri della Penisola</a></p></footer>
<script>(function(){var t=(document.title||"").trim();var h=document.getElementById("sp-title");if(h)h.textContent=t||"Descrizione originale";if(window.self!==window.top)document.body.classList.add("sp-embedded");})();</script>`;
const stylize=s=>{
 if(/id="sp-style"/.test(s))return s;
 if(/<frameset/i.test(s))return s;
 if(/<\/head>/i.test(s))s=s.replace(/<\/head>/i,HEAD+'</head>');
 else if(/<head[^>]*>/i.test(s))s=s.replace(/<head[^>]*>/i,m=>m+HEAD);
 else s=HEAD+s;
 if(/<body[^>]*>/i.test(s))s=s.replace(/<body[^>]*>/i,m=>m+TOP);
 else s=TOP+s;
 if(/<\/body>/i.test(s))s=s.replace(/<\/body>/i,FOOT+'</body>');
 else s+=FOOT;
 return s;
};
const internalize=buf=>{
 const s=buf.toString('latin1');
 const out=s.replace(/https?:\/\/(?:www\.)?giovis\.com\//g,'/giovis/')
            .replace(/https?:\/\/(?:www\.)?giovis\.com(?=["'\s<>])/g,'/giovis/')
            .replace(/file:\/\/\/[^"'\s<>]*?giovis\.com\//g,'/giovis/');
 return Buffer.from(stylize(out),'latin1');
};
const write=(out,buf)=>{fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,/\.html?$/i.test(out)?internalize(buf):buf);};
const files=walk('giovis-encoded');let n=0;const done=new Set();
for(const f of files){
 const m=f.match(/^(.*\.b64)\.part(\d+)$/);
 if(m){ if(done.has(m[1]))continue; done.add(m[1]);
  const parts=files.filter(x=>x.startsWith(m[1]+'.part')).sort((a,b)=>+a.split('.part')[1]-+b.split('.part')[1]);
  const rel=path.relative('giovis-encoded',m[1]).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);
  write(out,Buffer.from(parts.map(p=>fs.readFileSync(p,'utf8')).join(''),'base64'));n++;continue;}
 const rel=path.relative('giovis-encoded',f).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);
 write(out,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));n++;}
console.log('decoded',n);
