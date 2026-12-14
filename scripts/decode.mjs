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
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800;900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style id="sp-style">
:root{--bg:#edf2ec;--ink:#14261c;--forest:#0b2e21;--pine:#166534;--teal:#0f766e;--lime:#a3e635;--orange:#f97316;--line:#dbe5da;--card:#ffffff;--muted:#5b6f61}
*{box-sizing:border-box}
html{background:var(--bg)!important;scroll-behavior:smooth}
body{margin:0!important;background:var(--bg)!important;color:var(--ink)!important;font-family:Inter,system-ui,sans-serif!important;font-size:17px!important;line-height:1.65!important}
.sp-progress{position:fixed;top:0;left:0;height:4px;width:0;background:linear-gradient(90deg,var(--lime),var(--orange));z-index:200}
.sp-top{position:sticky;top:0;z-index:99;background:rgba(11,46,33,.94)!important;backdrop-filter:blur(10px);font-family:Archivo,sans-serif!important;font-size:14px;box-shadow:0 8px 30px rgba(11,46,33,.25)}
.sp-top-in{max-width:1180px;margin:auto;padding:12px 20px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.sp-logo{display:flex;align-items:center;gap:10px;color:#fff!important;text-decoration:none;margin-right:14px}
.sp-logo svg{width:34px;height:34px;flex:none}
.sp-logo b{font-size:17px;letter-spacing:-.02em;line-height:1.05}
.sp-logo small{display:block;font-family:Inter,sans-serif;font-weight:600;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--lime)}
.sp-top a.sp-nav{color:#dcefe2!important;text-decoration:none;font-weight:600;padding:8px 13px;border-radius:999px}
.sp-top a.sp-nav:hover{background:rgba(255,255,255,.12);color:#fff!important}
.sp-top .sp-back{margin-left:auto;color:var(--forest)!important;background:var(--lime)!important;padding:9px 16px;border-radius:999px;text-decoration:none;font-weight:800}
.sp-top .sp-back:hover{background:var(--orange)!important;color:#fff!important}
.sp-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#0b2e21 0%,#14532d 55%,#0f766e 100%);color:#fff}
.sp-hero:before{content:"";position:absolute;inset:-40% -10% auto auto;width:640px;height:640px;opacity:.5;background:repeating-radial-gradient(circle,transparent 0 34px,rgba(163,230,53,.16) 35px 36px)}
.sp-hero-in{max-width:980px;margin:auto;padding:54px 20px 92px;position:relative;z-index:1}
.sp-kicker{display:inline-flex;align-items:center;gap:8px;background:rgba(163,230,53,.16);border:1px solid rgba(163,230,53,.55);color:#d9f99d!important;font-family:Archivo,sans-serif!important;letter-spacing:.16em!important;text-transform:uppercase;font-size:11px!important;font-weight:800;padding:7px 13px;border-radius:999px}
.sp-kicker:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--lime)}
.sp-hero h1{font-family:Archivo,sans-serif;font-weight:900;font-size:clamp(38px,7vw,68px);line-height:.98;letter-spacing:-.03em;margin:18px 0 14px;color:#fff;max-width:12em}
.sp-credit{color:#cfe8d6;margin:0;font-size:16px;max-width:42em}
.sp-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:22px;font-family:Archivo,sans-serif;font-size:12px;font-weight:700}
.sp-chips span{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);padding:7px 12px;border-radius:999px}
.sp-mountains{position:absolute;left:0;right:0;bottom:-1px;width:100%;height:64px;display:block}
.sp-wrap{max-width:980px;margin:-52px auto 0;padding:0 20px;position:relative;z-index:2}
.sp-card{background:var(--card);border-radius:26px;box-shadow:0 24px 60px rgba(11,46,33,.18);padding:36px 40px;overflow:hidden}
.sp-foot{max-width:980px;margin:44px auto 0;padding:0 20px 54px;font-size:15px;color:var(--muted)}
.sp-foot-in{background:var(--forest);color:#dcefe2;border-radius:26px;padding:30px 34px}
.sp-foot b{color:#fff;font-family:Archivo,sans-serif}
.sp-foot a{color:var(--lime)!important;font-weight:700;text-decoration:none}
.sp-up{position:fixed;right:18px;bottom:18px;z-index:99;width:48px;height:48px;border-radius:50%;background:var(--forest);color:var(--lime);display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px;box-shadow:0 12px 30px rgba(11,46,33,.35)}
body.sp-embedded .sp-top,body.sp-embedded .sp-foot,body.sp-embedded .sp-up{display:none}
body.sp-embedded .sp-hero-in{padding:30px 20px 76px}
body.sp-embedded .sp-hero h1{font-size:clamp(30px,6vw,46px)}
[class*="auto-style"],[bgcolor],table,td,th,tr,tbody,div,span,font,p,li,ul,ol,blockquote,center{
 background-color:transparent!important;color:inherit!important;
 font-family:inherit!important;font-size:inherit!important;letter-spacing:normal!important}
table{width:100%!important;max-width:100%!important;height:auto!important;border-collapse:separate!important;border-spacing:0;margin-left:auto!important;margin-right:auto!important}
td,th{width:auto!important;height:auto!important;vertical-align:top;border-color:var(--line)!important;padding:8px 10px}
img{max-width:100%!important;height:auto!important;border-radius:16px;box-shadow:0 10px 28px rgba(11,46,33,.16)}
img[src*="shinystat"],img[src*="HOME07"],img[src*="med200x60"]{display:none!important}
iframe,embed,object,video{max-width:100%!important;border-radius:16px}
a{color:var(--pine)!important;font-weight:600;text-decoration-color:var(--orange);text-decoration-thickness:2px;text-underline-offset:3px}
a:hover{color:var(--orange)!important}
h1,h2,h3,h4{font-family:Archivo,sans-serif!important;color:var(--forest)!important;line-height:1.12;letter-spacing:-.02em}
hr{border:0;border-top:2px solid var(--line);margin:28px 0}
pre{overflow-x:auto;white-space:pre-wrap;font-size:14px;background:#f2f6f1;border-radius:14px;padding:16px}
::selection{background:var(--lime);color:var(--forest)}
@media(max-width:700px){
 body{font-size:16px!important}
 .sp-hero-in{padding:38px 18px 84px}
 .sp-wrap{padding:0 12px}
 .sp-card{padding:24px 18px;border-radius:20px}
 table,tbody,tr,td,th{display:block!important;width:100%!important}
 td,th{padding:4px 0}
 .sp-top-in{gap:4px;padding:10px 14px}.sp-top .sp-hide{display:none}
 .sp-logo b{font-size:15px}
}
</style>`;
const TOP=`<div class="sp-progress" id="sp-progress"></div><div class="sp-top"><div class="sp-top-in"><a class="sp-logo" href="/"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#a3e635"/><path d="M8 34 L20 14 L27 25 L31 19 L41 34 Z" fill="#0b2e21"/><circle cx="34" cy="13" r="4" fill="#f97316"/></svg><span><b>Sentieri della Penisola</b><small>Hiking &middot; Percorsi &middot; Camminate</small></span></a><a class="sp-nav sp-hide" href="/#sentieri">Sentieri</a><a class="sp-nav sp-hide" href="/#cartine">Cartine</a><a class="sp-nav sp-hide" href="/#archivio">Archivio</a><a class="sp-nav sp-hide" href="/#eventi">Eventi</a><a class="sp-back" href="/">&larr; Torna al sito</a></div></div>
<header class="sp-hero"><div class="sp-hero-in"><div class="sp-kicker">Percorso &middot; descrizione originale</div><h1 id="sp-title"></h1><p class="sp-credit">Testo originale di Giovanni Visetti, caricato dentro questo sito: percorso, foto e cartine come li ha descritti lui.</p><div class="sp-chips"><span>&#9968; Archivio Giovis</span><span>Testo integrale</span><span>Penisola Sorrentina &amp; dintorni</span></div></div><svg class="sp-mountains" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 L180 34 L320 62 L520 12 L700 54 L900 20 L1100 60 L1280 28 L1440 58 L1440 80 Z" fill="#edf2ec"/></svg></header>
<main class="sp-wrap"><article class="sp-card">`;
const FOOT=`</article></main><footer class="sp-foot"><div class="sp-foot-in"><p><b>Sentieri della Penisola</b> &middot; hiking, percorsi e camminate tra Sorrento, Costiera Amalfitana, Monti Lattari e Capri.<br>Informazioni, descrizioni, cartine e foto: &copy; Giovanni Visetti. Un'idea di Michele De Angelis &middot; <a href="https://mdeangelis.me">mdeangelis.me</a></p><p><a href="/">&larr; Torna a Sentieri della Penisola</a></p></div></footer><a class="sp-up" href="#" aria-label="Torna su">&uarr;</a>
<script>(function(){var t=(document.title||"").trim();var h=document.getElementById("sp-title");if(h)h.textContent=t||"Descrizione originale";if(window.self!==window.top)document.body.classList.add("sp-embedded");document.querySelectorAll("img").forEach(function(i){i.loading="lazy"});var bar=document.getElementById("sp-progress");addEventListener("scroll",function(){var d=document.documentElement;var m=d.scrollHeight-d.clientHeight;bar.style.width=(m>0?(d.scrollTop/m*100):0)+"%"});})();</script>`;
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
            .replace(/file:\/\/\/[^"'\s<>]*?giovis\.com\//g,'/giovis/')
            // Immagini in WebP: x.jpg -> x.jpg.webp (sorgenti .webp.b64)
            .replace(/(\.(?:jpe?g|gif|png))(?=["'#?\s<>])/gi,'$1.webp');
 return Buffer.from(stylize(out),'latin1');
};
const write=(out,buf)=>{fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,/\.html?$/i.test(out)?internalize(buf):buf);};
const files=walk('giovis-encoded');let n=0;const done=new Set();
for(const f of files){
 // Vecchie immagini jpg/gif/png: sostituite dalle versioni .webp.b64
 if(/\.(?:jpe?g|gif|png)\.b64$/i.test(f))continue;
 const m=f.match(/^(.*\.b64)\.part(\d+)$/);
 if(m){ if(done.has(m[1]))continue; done.add(m[1]);
  const parts=files.filter(x=>x.startsWith(m[1]+'.part')).sort((a,b)=>+a.split('.part')[1]-+b.split('.part')[1]);
  const rel=path.relative('giovis-encoded',m[1]).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);
  write(out,Buffer.from(parts.map(p=>fs.readFileSync(p,'utf8')).join(''),'base64'));n++;continue;}
 const rel=path.relative('giovis-encoded',f).replace(/\.b64$/,'');const out=path.join('dist/giovis',rel);
 write(out,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));n++;}
let posters=0;
if(fs.existsSync('posters'))for(const f of walk('posters')){
 if(!/\.b64$/i.test(f))continue;
 const rel=path.relative('posters',f).replace(/\.b64$/,'');
 const out=path.join('dist/posters',rel);
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));posters++;}
console.log('decoded',n,'posters',posters);
