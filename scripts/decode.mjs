import fs from 'node:fs';import path from 'node:path';
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/percorsi',{recursive:true});fs.mkdirSync('dist/media',{recursive:true});
// URL pubblici puliti/SEO: niente .htm e niente /giovis/ esposti.
// Pagine originali -> /percorsi/<slug>/, cartine/PDF/foto -> /media/<file>.
// I vecchi URL /giovis/*.htm redirigono (vercel.json).
const slugSeg=x=>{try{x=decodeURIComponent(x)}catch{}return x.replace(/\.html?$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')};
const slugPath=rel=>rel.split('/').map(slugSeg).filter(Boolean).join('/');
// 147082/147099 stanno in maps/ ma sono FOTO del Teide (pagine TeideTenerife), non cartine.
const PHOTOS=new Set(['maps/147082.jpg.webp','maps/147099.jpg.webp']);
const isMap=rel=>!PHOTOS.has(rel)&&/(^|\/)(maps|trailmaps|QR)\//i.test(rel)&&/\.webp$/i.test(rel);
const mapSlug=rel=>slugPath(rel.replace(/\.webp$/i,''));
const cleanUrl=rel=>maraOf(rel)?maraUrl(maraOf(rel)):/\.html?$/i.test(rel)?'/percorsi/'+slugPath(rel)+'/':isMap(rel)?'/cartine/'+mapSlug(rel)+'/':'/media/'+rel.split('/').map(encodeURIComponent).join('/');
const MARA=JSON.parse(fs.readFileSync('data/maratrail-pdf.json','utf8'));
const maraByFile=new Map(MARA.map(x=>[x.file,x]));
const maraByBase=new Map(MARA.map(x=>[x.file.split('/').pop().toLowerCase(),x]));
const maraOf=rel=>maraByFile.get(rel)||(/\.pdf$/i.test(rel)?maraByBase.get(rel.split('/').pop().toLowerCase()):null);
const maraUrl=x=>'/'+x.section+'/'+x.slug+'/';
const pageUrls=[];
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
.sp-hero h1{font-family:Archivo,sans-serif;font-weight:900;font-size:clamp(38px,7vw,68px);line-height:.98;letter-spacing:-.03em;margin:18px 0 14px;color:#fff!important;max-width:12em}
.sp-hero,.sp-hero p,.sp-hero span,.sp-hero b{color:#fff!important}
.sp-hero .sp-credit{color:#e6f4ea!important}
.sp-hero .sp-route{color:#d9f99d!important}
.sp-hero .sp-kicker{color:#d9f99d!important}
.sp-hero .sp-stat small{color:var(--lime)!important}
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
.sp-route{font-family:Archivo,sans-serif;font-weight:700;font-size:clamp(16px,2.6vw,21px);color:#d9f99d;margin:0 0 6px;line-height:1.45}
.sp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px;margin:26px 0 8px}
.sp-stat{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:18px;padding:14px 16px}
.sp-stat small{display:block;font-family:Archivo,sans-serif;font-size:10px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--lime)}
.sp-stat b{font-family:Archivo,sans-serif;font-size:19px;color:#fff;line-height:1.25}
.sp-article{max-width:760px;margin:auto}
.sp-article p{margin:0 0 18px;font-size:17.5px}
.sp-article h2{font-size:clamp(24px,4vw,32px);margin:38px 0 16px;padding-left:16px;border-left:6px solid var(--lime)}
.sp-article h2:first-child{margin-top:4px}
.sp-check{list-style:none;margin:0 0 22px;padding:0;display:grid;gap:10px}
.sp-check li{background:#f2f7f0;border:1px solid var(--line);border-radius:16px;padding:13px 16px 13px 44px;position:relative}
.sp-check li:before{content:"\\2713";position:absolute;left:15px;top:12px;width:20px;height:20px;border-radius:50%;background:var(--pine);color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}
.sp-article figure{margin:26px 0}
.sp-article figure img{width:100%;display:block}
.sp-article figcaption{font-size:14px;color:var(--muted);margin-top:8px;text-align:center}
.sp-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin:26px 0}
.sp-gallery figure{margin:0}
.sp-gallery img{width:100%;height:210px;object-fit:cover;display:block}
.sp-mapcard{background:var(--forest);border-radius:24px;padding:18px;margin:8px 0 30px;color:#dcefe2}
.sp-mapcard img{width:100%;display:block;background:#fff}
.sp-mapcard h2{color:#fff!important;border:0;padding:0;margin:16px 4px 6px}
.sp-mapcard p{margin:0 4px 14px}
.sp-actions{display:flex;gap:10px;flex-wrap:wrap;margin:14px 4px 4px}
.sp-btn{background:var(--lime)!important;color:var(--forest)!important;padding:11px 18px;border-radius:999px;text-decoration:none!important;font-family:Archivo,sans-serif;font-weight:800;font-size:14px}
.sp-btn.ghost{background:rgba(255,255,255,.12)!important;color:#fff!important;border:1px solid rgba(255,255,255,.35)}
.sp-source{background:#fff8ec;border:1px solid #f3ddba;border-radius:18px;padding:18px 20px;margin-top:36px;font-size:15px}
@media(max-width:700px){.sp-article p{font-size:16.5px}.sp-stats{grid-template-columns:repeat(2,1fr)}}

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
const escH=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const topHtml=meta=>`<div class="sp-progress" id="sp-progress"></div><div class="sp-top"><div class="sp-top-in"><a class="sp-logo" href="/"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#a3e635"/><path d="M8 34 L20 14 L27 25 L31 19 L41 34 Z" fill="#0b2e21"/><circle cx="34" cy="13" r="4" fill="#f97316"/></svg><span><b>Sentieri della Penisola</b><small>Hiking &middot; Percorsi &middot; Camminate</small></span></a><a class="sp-nav sp-hide" href="/">&#8962; Home</a><a class="sp-nav sp-hide" href="/#sentieri">Sentieri</a><a class="sp-nav sp-hide" href="/#cartine">Cartine</a><a class="sp-nav sp-hide" href="/#archivio">Archivio</a><a class="sp-nav sp-hide" href="/#eventi">Eventi</a><a class="sp-back" href="/" aria-label="Torna alla home di Sentieri della Penisola">&#8962; Home</a></div></div>
<header class="sp-hero"><div class="sp-hero-in"><div class="sp-kicker">${meta&&(meta.stats&&meta.stats.length||meta.route)?'Percorso hiking &middot; dati Giovis':'Archivio Giovis &middot; pagina originale'}</div><h1 id="sp-title">${meta&&meta.title?escH(meta.title):''}</h1>${meta&&meta.route?`<p class="sp-route">${meta.route}</p>`:''}<p class="sp-credit">Informazioni e cartine di Giovanni Visetti, reimpaginate per camminare: percorso, dati tecnici, foto e cartina in un'unica scheda moderna. Il testo resta il suo, integrale.</p>${meta&&meta.stats&&meta.stats.length?`<div class="sp-stats">${meta.stats.map(x=>`<div class="sp-stat"><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</div>`:`<div class="sp-chips"><span>&#9968; Archivio Giovis</span><span>Testo integrale</span><span>Penisola Sorrentina &amp; dintorni</span></div>`}</div><svg class="sp-mountains" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80 L180 34 L320 62 L520 12 L700 54 L900 20 L1100 60 L1280 28 L1440 58 L1440 80 Z" fill="#edf2ec"/></svg></header>
<main class="sp-wrap"><article class="sp-card">`;
const FOOT=`</article></main><footer class="sp-foot"><div class="sp-foot-in"><p><b>Sentieri della Penisola</b> &middot; hiking, percorsi e camminate tra Sorrento, Costiera Amalfitana, Monti Lattari e Capri.<br>Informazioni, descrizioni, cartine e foto: &copy; Giovanni Visetti. Un'idea di Michele De Angelis &middot; <a href="https://mdeangelis.me">mdeangelis.me</a></p><p><a href="/">&larr; Torna a Sentieri della Penisola</a></p></div></footer><a class="sp-up" href="#" aria-label="Torna su">&uarr;</a>
<script>(function(){var t=(document.title||"").trim();var h=document.getElementById("sp-title");if(h)h.textContent=t||"Descrizione originale";if(window.self!==window.top)document.body.classList.add("sp-embedded");document.querySelectorAll("img").forEach(function(i){i.loading="lazy"});var bar=document.getElementById("sp-progress");addEventListener("scroll",function(){var d=document.documentElement;var m=d.scrollHeight-d.clientHeight;bar.style.width=(m>0?(d.scrollTop/m*100):0)+"%"});})();</script>`;

// Reimpaginazione moderna hiking: i dati restano quelli di Giovis
// (testo integrale), ma la tabella FrontPage a colonne viene sciolta
// in una scheda percorso: itinerario, dati tecnici, sezioni, cartina,
// galleria foto. Se l'estrazione perdesse testo, si torna al layout
// precedente (fallback in stylize).
const CURATED={
 'sirenuse.htm':{title:'Sentiero delle Sirenuse',
  route:'Sant&rsquo;Agata &#8594; Torca &#8594; Malacoccola &#8594; Pizzetiello &#8594; San Martino &#8594; Tore &#8594; Sant&rsquo;Agata',
  stats:[['Distanza','~9 km'],['Dislivello','~300 m'],['Tempo','2h30&ndash;4h'],['Quota','330&ndash;520 m'],['Tipo','Anello'],['Difficolt&agrave;','Nessuna particolare']],
  map:{img:'/media/maps/SirenuseTrail975.gif.webp',href:'/cartine/maps/sirenusetrail975-gif/',label:'Cartina del Sentiero delle Sirenuse'}}
};
const fixMoji=x=>x.replace(/\u00c3\u00a0/g,'&agrave;').replace(/\u00c3\u00a8/g,'&egrave;').replace(/\u00c3\u00a9/g,'&eacute;').replace(/\u00c3\u00ac/g,'&igrave;').replace(/\u00c3\u00b2/g,'&ograve;').replace(/\u00c3\u00b9/g,'&ugrave;').replace(/\u00e2\u0080\u00a2/g,'&bull;').replace(/\u00e2\u0080\u0099/g,'&rsquo;').replace(/\u00e2\u0080\u0098/g,'&lsquo;').replace(/\u00e2\u0080\u009c/g,'&ldquo;').replace(/\u00e2\u0080\u009d/g,'&rdquo;').replace(/\u00e2\u0080\u0093/g,'&ndash;').replace(/\u00e2\u0080\u0094/g,'&mdash;').replace(/\u00c2\u00b0/g,'&deg;').replace(/\u00c2\u00a0/g,' ');
const plainOf=h=>fixMoji(h.replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&bull;/gi,'\u2022').replace(/&rsquo;/gi,"'").replace(/&[a-z]+;/gi,' ').replace(/\s+/g,' ').trim());
const mediaExists=src=>{if(!src.startsWith('/media/'))return true;let rel;try{rel=decodeURIComponent(src.slice(7))}catch{rel=src.slice(7)}
 return fs.existsSync(path.join('giovis-encoded',rel+'.b64'))||fs.existsSync(path.join('giovis-encoded',rel.replace(/\.webp$/i,'')+'.b64'));};
const cleanInline=h=>{
 h=h.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');
 h=h.replace(/<\/?(span|font|u|small|big|sub|sup|center|div|table|tbody|thead|tr|td|th|blockquote)[^>]*>/gi,'');
 h=h.replace(/<b(\s[^>]*)?>/gi,'<strong>').replace(/<\/b>/gi,'</strong>');
 h=h.replace(/<a\s[^>]*href="([^"]*)"[^>]*>/gi,'<a href="$1">');
 h=h.replace(/<img\s[^>]*src="([^"]*)"[^>]*>/gi,(m,src)=>mediaExists(src)?'<img src="'+src+'" alt="" loading="lazy">':'');
 h=h.replace(/<(p|li|ul|ol|h[1-6]|strong|em|i|br|hr)(\s[^>]*)?>/gi,'<$1>');
 h=h.replace(/<(?!\/?(a|strong|em|i|br|img)\b)[^>]+>/gi,'');
 return fixMoji(h).replace(/(&nbsp;\s*)+/gi,' ').replace(/\s+/g,' ').trim();
};
const reflow=(s,rel)=>{
 const cur=CURATED[(rel||'').toLowerCase()]||{};
 const titleM=s.match(/<title>([\s\S]*?)<\/title>/i);
 const docTitle=titleM?plainOf(titleM[1]):'';
 let body=(s.match(/<body[^>]*>([\s\S]*?)<\/body>/i)||[,''])[1]||s;
 body=body.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');
 // banner e pulsanti del vecchio sito: non sono contenuti del percorso
 body=body.replace(/<a[^>]*href="[^"]*(discettazionierranti|maratrail\/mtetrek|travels\/hpagetrav|percorsi\/default\/)[^"]*"[^>]*>[\s\S]*?<\/a>/gi,'');
 body=body.replace(/<img[^>]*src="[^"]*(HOME07|BNRblog|maratraiilx|gvtrav|shinystat|med200x60)[^"]*"[^>]*>/gi,'');
 const origPlain=plainOf(body);
 const marked=body
  .replace(/<\/(p|li|td|tr|div|center|h[1-6]|blockquote)>/gi,'\n@@\n')
  .replace(/<(p|li|h[1-6])(\s[^>]*)?>/gi,'\n@@\n')
  .replace(/<br\s*\/?>/gi,'\n@@\n')
  .replace(/(caratteristiche tecniche|punti di forza)/gi,'\n@@\n$1\n@@\n');
 const blocks=[];let route=cur.route||'';let seenTitle=false;
 for(const chunk of marked.split(/\s*@@\s*/)){
  const html=cleanInline(chunk);const text=plainOf(html);
  const imgs=[...html.matchAll(/<img src="([^"]*)"[^>]*>/gi)].map(m=>m[1]);
  if(!text&&!imgs.length)continue;
  if(text.length<2&&!imgs.length)continue;
  if(/^(home|torna|back)$/i.test(text))continue;
  if(!seenTitle&&(text===docTitle||(cur.title&&text===cur.title))){seenTitle=true;continue;}
  if(text.length<=150&&(text.match(/>/g)||[]).length>=2&&cur.route)continue;
  if(!route&&text.length<=150&&(text.match(/>/g)||[]).length>=2&&!/[.!?]$/.test(text)){route=escH(text).replace(/&gt;/g,'&#8594;');continue;}
  if(imgs.length&&text.length<3){for(const src of imgs)if(!/^\/cartine\//.test(src))blocks.push({t:'img',src});continue;}
  if(/^[•·\-–]\s*/.test(text)){blocks.push({t:'li',html:html.replace(/^[•·\-–]\s*/,'')});continue;}
  const known=/^(caratteristiche tecniche|punti di forza|il percorso|descrizione|cartina|video|foto|come arrivare|note|avvertenze|english|in english)/i.test(text);
  if(text.length<=64&&!/<a\s/.test(html)&&(known||(/<strong>/.test(html)&&plainOf(html.replace(/<strong>[\s\S]*?<\/strong>/i,''))===''&&!/[.,;:]$/.test(text)))){
   blocks.push({t:'h2',html:escH(text.replace(/:$/,''))});continue;}
  blocks.push({t:'p',html});
 }
 for(let j=blocks.length-1;j>0;j--){const a=blocks[j-1],b=blocks[j];
  if(a.t==='p'&&b.t==='p'&&!/[.!?:;]$/.test(plainOf(a.html))&&/^[a-z\u00e0-\u00ff]/.test(plainOf(b.html))){a.html+=' '+b.html;blocks.splice(j,1);}}
 const got=blocks.map(b=>plainOf(b.html||'')).join(' ').length;
 if(!blocks.length||got<origPlain.length*0.5)return null;
 // dati tecnici generici dal testo, se non curati
 let stats=cur.stats||[];
 if(!stats.length){
  const km=origPlain.match(/(?:anello|percorso|escursione|itinerario)[^.<]{0,50}?(\d+[.,]?\d*)\s*km\b/i)||origPlain.match(/(\d+[.,]?\d*)\s*km[^.<]{0,30}?(?:anello|percorso|escursione)/i),dis=origPlain.match(/(\d+)\s*m(?:etri)?\s+di dislivello/i),
        tempo=origPlain.match(/\b(\d+h\d*'?\s*[-–]\s*\d+h\d*'?|\d+h\d+)\b/i),quota=origPlain.match(/quota minima\s*(\d+)\s*m.*?massima\s*(\d+)\s*m/i);
  if(km)stats.push(['Distanza','~'+km[1]+' km']);
  if(dis)stats.push(['Dislivello','~'+dis[1]+' m']);
  if(tempo)stats.push(['Tempo',tempo[1].replace(/\s+/g,'')]);
  if(quota)stats.push(['Quota',quota[1]+'&ndash;'+quota[2]+' m']);
  if(/ad anello/i.test(origPlain))stats.push(['Tipo','Anello']);
 }
 // cartina: curata o primo link /cartine/ nel testo
 let map=cur.map||null;
 if(!map){const m=body.match(/href="(\/cartine\/[^"]+)"/i);if(m)map={href:m[1],label:'Cartina del percorso'};}
 let out='<div class="sp-article">';
 if(map)out+='<section class="sp-mapcard">'+(map.img?`<a href="${map.href}"><img src="${map.img}" alt="${escH(map.label)}" loading="lazy"></a>`:'')+`<h2>${escH(map.label)}</h2><p>Cartina originale di Giovanni Visetti: aprila a tutto schermo, zoomala in cammino o scaricala per usarla offline.</p><div class="sp-actions"><a class="sp-btn" href="${map.href}">Apri cartina interattiva</a>${map.img?`<a class="sp-btn ghost" href="${map.img}" download>Scarica WebP</a>`:''}<a class="sp-btn ghost" href="/#cartine">Tutte le cartine</a></div></section>`;
 let i=0,firstP=true;
 while(i<blocks.length){
  const b=blocks[i];
  if(b.t==='li'){const items=[];while(i<blocks.length&&blocks[i].t==='li')items.push(blocks[i++].html);
   out+='<ul class="sp-check">'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';continue;}
  if(b.t==='img'){const imgs=[];while(i<blocks.length&&blocks[i].t==='img')imgs.push(blocks[i++].src);
   out+=imgs.length>1?'<div class="sp-gallery">'+imgs.map(src=>`<figure><img src="${src}" alt="" loading="lazy"></figure>`).join('')+'</div>'
    :`<figure><img src="${imgs[0]}" alt="" loading="lazy"></figure>`;continue;}
  if(b.t==='h2'){out+='<h2>'+b.html+'</h2>';i++;continue;}
  if(firstP&&plainOf(b.html).length>140){out+='<h2>Il percorso</h2>';firstP=false;}
  out+='<p>'+b.html+'</p>';i++;
 }
 out+='<div class="sp-source"><b>Fonte:</b> informazioni, descrizione, foto e cartine di <b>Giovanni Visetti</b> (archivio Giovis), qui reimpaginate in una scheda hiking moderna senza riscrivere il suo testo. Controlla sempre condizioni e segnaletica sul posto; emergenze 112.</div></div>';
 return {html:out,meta:{title:cur.title||docTitle,route,stats}};
};
const stylize=(s,rel)=>{
 if(rel)s=s.replace(/<head[^>]*>/i,m=>m+'<link rel="canonical" href="https://sentieri-penisola.vercel.app'+cleanUrl(rel)+'">');
 if(/id="sp-style"/.test(s))return s;
 if(/<frameset/i.test(s))return s;
 if(/<\/head>/i.test(s))s=s.replace(/<\/head>/i,HEAD+'</head>');
 else if(/<head[^>]*>/i.test(s))s=s.replace(/<head[^>]*>/i,m=>m+HEAD);
 else s=HEAD+s;
 const rf=/<frameset/i.test(s)?null:reflow(s,rel);
 if(rf){if(/<body[^>]*>[\s\S]*?<\/body>/i.test(s))s=s.replace(/<body[^>]*>[\s\S]*?<\/body>/i,'<body>'+topHtml(rf.meta)+rf.html+FOOT+'</body>');else s=s.replace(/<\/head>/i,'</head><body>'+topHtml(rf.meta)+rf.html+FOOT+'</body>');return s;}
 if(/<body[^>]*>/i.test(s))s=s.replace(/<body[^>]*>/i,m=>m+topHtml(null));
 else s=topHtml(null)+s;
 if(/<\/body>/i.test(s))s=s.replace(/<\/body>/i,FOOT+'</body>');
 else s+=FOOT;
 return s;
};
const internalize=(buf,rel)=>{
 let s=buf.toString('latin1');
 // Tracker ereditati da giovis.com: il beacon Cloudflare posta a
 // /cdn-cgi/rum su questo dominio (404 su Vercel), ShinyStat e' il
 // contatore del vecchio sito. Vanno tolti, non sono contenuti.
 s=s.replace(/<script[^>]*cloudflareinsights[^>]*>[\s\S]*?<\/script>/gi,'');
 s=s.replace(/<script[^>]*shinystat[^>]*>[\s\S]*?<\/script>/gi,'');
 s=s.replace(/<noscript>(?:(?!<\/noscript>)[\s\S])*?shinystat(?:(?!<\/noscript>)[\s\S])*?<\/noscript>/gi,'');
 s=s.replace(/<a[^>]*shinystat[^>]*>\s*<img[^>]*shinystat[^>]*>\s*<\/a>/gi,'');
 s=s.replace(/<img[^>]*shinystat[^>]*>/gi,'');
 // Email offuscate Cloudflare (/cdn-cgi/l/email-protection + script
 // email-decode): senza Cloudflare sono link rotti. Decodifica XOR
 // (primo byte = chiave) e ripristina veri mailto.
 const cfMail=hex=>{const k=parseInt(hex.slice(0,2),16);let o='';for(let i=2;i<hex.length;i+=2)o+=String.fromCharCode(parseInt(hex.slice(i,i+2),16)^k);return o};
 s=s.replace(/<script[^>]*cdn-cgi[^>]*>[\s\S]*?<\/script>/gi,'');
 s=s.replace(/<a[^>]*href=["']\/cdn-cgi\/l\/email-protection#([0-9a-f]+)["'][^>]*>([\s\S]*?)<\/a>/gi,(m,hex,inner)=>{const e=cfMail(hex);const t=/__cf_email__|email.{0,10}protected/i.test(inner)?e:inner;return '<a href="mailto:'+e+'">'+t+'</a>'});
 s=s.replace(/<span[^>]*data-cfemail=["']([0-9a-f]+)["'][^>]*>[\s\S]*?<\/span>/gi,(m,hex)=>cfMail(hex));
 // immagini WebP prima della risoluzione dei percorsi
 s=s.replace(/(\.(?:jpe?g|gif|png))(?=["'#?\s<>])/gi,'$1.webp');
 const dir=path.posix.dirname(rel)==='.'?'':path.posix.dirname(rel);
 const resolveRef=ref=>{
   if(!ref||/^(?:#|mailto:|tel:|javascript:|data:)/i.test(ref))return ref;
   let suffix='';const m=ref.match(/^([^?#]*)([?#].*)?$/);let core=m[1];suffix=m[2]||'';
   if(!core)return ref;
   core=core.replace(/\\/g,'/');
   let target=null;
   const abs=core.match(/^(?:https?:)?\/\/(?:www\.)?giovis\.com\/(.*)$/i)||core.match(/^file:\/\/\/[^"'\s<>]*?giovis\.com\/(.*)$/i);
   if(abs)target=abs[1];
   else if(/^https?:\/\//i.test(core)||core.startsWith('//'))return ref;
   else if(core.startsWith('/giovis/'))target=core.slice(8);
   else if(core.startsWith('/percorsi/')||core.startsWith('/media/')||core==='/')return ref;
   else if(core.startsWith('/'))return ref;
   else target=path.posix.normalize(path.posix.join(dir,core));
   if(!target||target==='.'||target.startsWith('../'))return ref;
   try{target=decodeURIComponent(target)}catch{}
   if(/\/$/.test(target))target+='default.htm';
   return cleanUrl(target)+suffix;
 };
 s=s.replace(/\b(href|src|action|background|poster)\s*=\s*(["'])([^"']*)\2/gi,(m,a,q,v)=>a+'='+q+resolveRef(v)+q);
 s=s.replace(/\b(href|src)\s*=\s*([^\s"'>]+)/gi,(m,a,v)=>a+'='+resolveRef(v));
 // riferimenti .htm in script/testo quotato
 s=s.replace(/(["'])([^"'\s<>]+\.html?(?:[?#][^"']*)?)\1/gi,(m,q,v)=>q+resolveRef(v)+q);
 // Niente 404 interni: immagini/link verso file non presenti
 // nell'archivio recuperato (es. epub/mobi/video mai scaricati,
 // banner del vecchio sito) vengono rimossi/scollegati in build,
 // il testo resta. Appena il file viene aggiunto a giovis-encoded
 // il riferimento torna automaticamente.
 const ok=existingUrls();
 const dead=u=>{u=u.split(/[?#]/)[0];if(!/^\/(media|percorsi|cartine|programmi|posters)\//.test(u))return false;
  try{u=decodeURIComponent(u)}catch{} return !ok.has(u)&&!ok.has(u.replace(/\/?$/,'/'));};
 s=s.replace(/<img[^>]*\bsrc="([^"]*)"[^>]*>/gi,(m,src)=>dead(src)?'':m);
 s=s.replace(/<link[^>]*\bhref="([^"]*)"[^>]*>/gi,(m,src)=>dead(src)?'':m);
 s=s.replace(/<script[^>]*\bsrc="([^"]*)"[^>]*>[\s\S]*?<\/script>/gi,(m,src)=>dead(src)?'':m);
 s=s.replace(/<a\s[^>]*href="([^"]*)"[^>]*>/gi,(m,href)=>dead(href)?'<a>':m);
 return Buffer.from(stylize(s,rel),'latin1');
};
let _urls=null;
const existingUrls=()=>{if(_urls)return _urls;_urls=new Set(['/']);
 for(const f of walk('giovis-encoded')){
  if(/\.(?:jpe?g|gif|png)\.b64$/i.test(f))continue;
  const rel=path.relative('giovis-encoded',f).replace(/\.b64(\.part\d+)?$/,'');
  _urls.add(cleanUrl(rel));_urls.add('/media/'+rel);}
 if(fs.existsSync('posters'))for(const f of walk('posters'))
  _urls.add('/posters/'+path.relative('posters',f).replace(/\.b64$/,''));
 return _urls;};
const cleanIndex=()=>{
 let s=fs.readFileSync('index.html','utf8');
 const U=`const U=u=>{u=String(u);if(u.startsWith('/'))return u;if(u.startsWith('giovis/'))u=u.slice(7);const low=u.toLowerCase(),slug=x=>{try{x=decodeURIComponent(x)}catch(e){}return x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')};if(low.endsWith('.htm')||low.endsWith('.html'))return '/percorsi/'+u.split('/').map(x=>slug(x.replace(/[.](html?)$/i,''))).filter(Boolean).join('/')+'/';if((low.startsWith('maps/')||low.startsWith('trailmaps/')||low.startsWith('qr/'))&&low.endsWith('.webp'))return '/cartine/'+u.slice(0,-5).split('/').map(slug).filter(Boolean).join('/')+'/';return '/media/'+u.split('/').map(encodeURIComponent).join('/')};`;
 s=s.replace('const $=i=>document.getElementById(i);','const $=i=>document.getElementById(i);\n'+U);
 s=s.replace(/href="giovis\/\$\{([^}]+)\}"/g,'href="${U($1)}"');
 s=s.replace(/data-src="giovis\/\$\{([^}]+)\}"/g,'data-src="${U($1)}"');
 s=s.replace(/"giovis\/"/g,'"/"');
 s=s.replace(/"giovis\/([^"$]+)"/g,(m,v)=>'"'+cleanUrl(v)+'"');
 s=s.replace(/"([A-Za-z0-9_\/. -]+\.html?)"/g,(m,v)=>'"'+cleanUrl(v)+'"');
 s=s.replace(/"((?:capri|libri|maratrail|cine|hpage|pizz)\/[^"]+\.(?:pdf|webp))"/g,'"/media/$1"');
 s=s.replace(/"((?:maps|QR|trailmaps)\/[^"]+\.pdf)"/g,'"/media/$1"');
 return s;
};

const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mapViewer=(rel)=>{
 const name=path.posix.basename(rel).replace(/\.(gif|jpe?g|png)\.webp$/i,'').replace(/[-_]+/g,' ');
 const title=/sirenuse/i.test(rel)?'Sentiero delle Sirenuse':name;
 const media='/media/'+rel.split('/').map(encodeURIComponent).join('/');
 const sirenuse=/sirenuse/i.test(rel);
 const gpx=sirenuse?`<a class="btn primary" href="https://it.wikiloc.com/percorsi-escursionismo/sentiero-delle-sirenuse-71924600" target="_blank" rel="noopener">Traccia GPX/KML su Wikiloc ↗</a><a class="btn" href="https://www.alltrails.com/it-it/sentiero/italy/campania/sant-agata-sentiero-delle-sirenuse" target="_blank" rel="noopener">Apri in AllTrails ↗</a>`:`<span class="note">Traccia GPX: in preparazione percorso per percorso, solo da tracce verificate (mai inventate dalla cartina).</span>`;
 return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Cartina hiking · Sentieri della Penisola</title><meta name="description" content="Cartina hiking ${esc(title)}: zoom, download WebP, GPX e app di navigazione. Fonte Giovanni Visetti.">
<link rel="canonical" href="https://sentieri-penisola.vercel.app/cartine/${mapSlug(rel)}/">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>body{margin:0;font-family:Inter,system-ui;background:#edf2ec;color:#14261c}header{background:linear-gradient(135deg,#0b2e21,#0f766e);color:#fff;padding:28px 20px}header .in,main{max-width:1180px;margin:auto}h1{font-family:Archivo;font-size:clamp(30px,6vw,56px);line-height:1;margin:8px 0}.kick{color:#a3e635;font-weight:800;letter-spacing:.16em;text-transform:uppercase;font-size:12px}main{padding:20px}.bar{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}.btn{background:#fff;color:#0b2e21;border:1px solid #cbdccf;padding:11px 16px;border-radius:999px;text-decoration:none;font-weight:700;cursor:pointer;font:inherit}.btn.primary{background:#a3e635;border-color:#a3e635}.stage{background:#0b2e21;border-radius:24px;overflow:auto;max-height:78vh;touch-action:pan-x pan-y;box-shadow:0 24px 60px rgba(11,46,33,.22)}.stage img{display:block;width:100%;height:auto;transform-origin:0 0}.panel{background:#fff;border-radius:22px;padding:22px;margin-top:18px;line-height:1.65}.note{color:#5b6f61}footer{padding:0 20px 36px;color:#5b6f61}footer div{max-width:1180px;margin:auto}a{color:#166534}.homelink{display:inline-flex;align-items:center;gap:6px;color:#0b2e21;background:#a3e635;font-family:Archivo,sans-serif;font-weight:800;font-size:14px;text-decoration:none;padding:9px 16px;border-radius:999px;margin-bottom:18px}.homelink:hover{background:#f97316;color:#fff}.homelink:focus-visible{outline:3px solid #f97316;outline-offset:3px}</style></head>
<body><header><div class="in"><a class="homelink" href="/" aria-label="Torna alla home">⌂ Home · Sentieri della Penisola</a><div class="kick">Cartina hiking · zoom e download</div><h1>${esc(title)}</h1><p>Cartina originale di Giovanni Visetti, modernizzata in WebP e consultabile come in un'app outdoor.</p></div></header>
<main><div class="bar"><button class="btn" id="zin">＋ Zoom</button><button class="btn" id="zout">－</button><button class="btn" id="zfit">Adatta</button><a class="btn primary" href="${media}" download>Scarica cartina WebP</a>${gpx}<button class="btn" id="share">Condividi</button><a class="btn" href="/">⌂ Home</a></div>
<div class="stage" id="stage"><img id="map" src="${media}" alt="Cartina ${esc(title)}"></div>
<section class="panel"><h2>Usarla in cammino: app terze o custom</h2><p><b>GPX/KML</b> è il formato universale: si importa in <b>Komoot, AllTrails, Wikiloc, OsmAnd, Gaia GPS, Strava</b> e negli orologi GPS. Dove la traccia verificata esiste, qui sopra trovi il collegamento diretto; la cartina WebP resta il riferimento visivo offline (scaricala prima di partire).</p><p><b>App custom Sentieri</b>: sì, si può fare come PWA/Android leggera sullo stesso archivio (percorsi, cartine offline, GPX, posizione GPS, avvisi), senza duplicare i contenuti. Prima servono le tracce GPX verificate percorso per percorso.</p><p class="note">Fonte cartina: © Giovanni Visetti, archivio Giovis. Controlla sempre condizioni e segnaletica sul posto; emergenze 112.</p></section></main>
<footer><div><a href="/">⌂ Home · Sentieri della Penisola</a> · un'idea di Michele De Angelis</div></footer>
<script>let z=1;const img=document.getElementById('map');const set=()=>img.style.width=(z*100)+'%';zin.onclick=()=>{z=Math.min(4,z*1.4);set()};zout.onclick=()=>{z=Math.max(1,z/1.4);set()};zfit.onclick=()=>{z=1;set()};img.ondblclick=()=>{z=z>1?1:2.2;set()};share.onclick=async()=>{const d={title:document.title,url:location.href};if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(location.href);share.textContent='Link copiato'}};</script></body></html>`};

const maraLanding=x=>{
 const raw='/media/'+x.file.split('/').map(encodeURIComponent).join('/');
 const isMapPdf=x.section==='cartine';
 const kind=isMapPdf?'Cartina PDF MaraTrail':'Programma PDF MaraTrail';
 const what=isMapPdf?'È una cartina in formato A4: puoi aprirla a tutto schermo, stamparla o salvarla sul telefono prima di partire.':'È il programma storico di una camminata MaraTrail: racconta percorso, tappe e organizzazione di quell’edizione.';
 const caution=isMapPdf?'Non è una traccia GPS e non dice se oggi il sentiero è aperto: controlla meteo, chiusure, acqua e segnaletica prima di partire.':'Date, orari, trasporti e contatti sono quelli dell’epoca: non usarli come informazioni attuali.';
 return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(x.title)} · ${kind} · Sentieri della Penisola</title><meta name="description" content="${esc(x.desc)}">
<link rel="canonical" href="https://sentieri-penisola.vercel.app${maraUrl(x)}">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>body{margin:0;font-family:Inter,system-ui,sans-serif;background:#edf2ec;color:#14261c;line-height:1.65}header{background:linear-gradient(135deg,#0b2e21,#14532d 58%,#0f766e);color:#fff;padding:34px 20px 42px}header .in,main,footer div{max-width:980px;margin:auto}.kick{color:#d9f99d;font-family:Archivo,sans-serif;font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:12px}h1{font-family:Archivo,sans-serif;font-size:clamp(34px,7vw,64px);line-height:1.02;letter-spacing:-.03em;margin:12px 0}.place{color:#e7f5e9;font-size:18px;margin:0}main{padding:22px 20px}.card{background:#fff;border-radius:24px;padding:26px;box-shadow:0 18px 44px rgba(11,46,33,.12)}.lead{font-size:19px;margin-top:0}.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:22px 0}.fact{background:#f2f7ef;border:1px solid #dbe5da;border-radius:16px;padding:14px}.fact small{display:block;color:#52665a;font-family:Archivo,sans-serif;font-weight:800;text-transform:uppercase;letter-spacing:.1em;font-size:11px}.fact b{font-size:17px}.actions{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0}.btn{display:inline-flex;align-items:center;min-height:48px;background:#166534;color:#fff;border:2px solid #166534;padding:10px 18px;border-radius:999px;text-decoration:none;font-family:Archivo,sans-serif;font-weight:800}.btn.alt{background:#fff;color:#14532d}.btn:focus-visible,a:focus-visible{outline:3px solid #f97316;outline-offset:3px}.warn{background:#fff7ed;border-left:5px solid #f97316;border-radius:12px;padding:14px 16px}.preview{width:100%;height:min(78vh,900px);border:0;border-radius:18px;background:#dcefe2;margin-top:18px}footer{padding:0 20px 38px;color:#52665a}.homelink{display:inline-flex;align-items:center;gap:6px;color:#0b2e21;background:#a3e635;font-family:Archivo,sans-serif;font-weight:800;font-size:14px;text-decoration:none;padding:9px 16px;border-radius:999px;margin-bottom:18px}.homelink:hover{background:#f97316;color:#fff}.homelink:focus-visible{outline:3px solid #f97316;outline-offset:3px}@media(max-width:620px){.card{padding:20px}.preview{height:62vh}.actions .btn{flex:1;justify-content:center}}</style></head>
<body><header><div class="in"><a class="homelink" href="/" aria-label="Torna alla home">⌂ Home · Sentieri della Penisola</a><div class="kick">${kind} · spiegato semplice</div><h1>${esc(x.title)}</h1><p class="place">${esc(x.place)}</p></div></header>
<main><section class="card"><p class="lead">${esc(x.desc)}</p><p>${what}</p>
<div class="facts"><div class="fact"><small>Che cos’è</small><b>${isMapPdf?'Cartina da consultare':'Programma storico'}</b></div><div class="fact"><small>Zona</small><b>${esc(x.area)}</b></div><div class="fact"><small>Formato</small><b>PDF · ${x.pages} ${x.pages===1?'pagina':'pagine'}</b></div><div class="fact"><small>Fonte</small><b>Giovanni Visetti · MaraTrail</b></div></div>
<div class="actions"><a class="btn" href="${raw}" target="_blank" rel="noopener">Apri il PDF</a><a class="btn alt" href="${raw}" download>Scarica il PDF</a><a class="btn alt" href="/#cartine">Tutte le cartine</a><a class="btn alt" href="/">⌂ Home</a></div>
<p class="warn"><b>Attenzione:</b> ${caution} In emergenza chiama il 112.</p>
<iframe class="preview" src="${raw}#view=FitH" title="Anteprima PDF: ${esc(x.title)}" loading="lazy"></iframe>
<p>Se l’anteprima non si vede sul telefono, usa “Apri il PDF”. Nome originale del file: <code>${esc(x.file.split('/').pop())}</code>.</p></section></main>
<footer><div><a href="/">← Sentieri della Penisola</a> · Cartine e programmi © Giovanni Visetti, archivio Giovis/MaraTrail.</div></footer></body></html>`};
// Un solo link per le 11 tavole Coste del libro 2018 (niente 11 schede uguali in #cartine).
const costePage=()=>{
 const cards=Array.from({length:11},(_,i)=>i+1).map(n=>{
  const img=`/media/costeSorrentoAmalfi/map${n}.jpg.webp`;
  return `<article class="plate"><a href="${img}" target="_blank" rel="noopener"><img src="${img}" alt="Coste sorrentina e amalfitana, tavola ${n}" loading="lazy" decoding="async"></a><div class="pbody"><h2>Tavola ${n}</h2><div class="actions"><a class="btn" href="${img}" target="_blank" rel="noopener">Apri a tutto schermo</a><a class="btn alt" href="${img}" download>Scarica WebP</a></div></div></article>`;}).join('');
 return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Coste sorrentina e amalfitana — 11 tavole (libro 2018) · Sentieri della Penisola</title><meta name="description" content="Le 11 tavole cartografiche delle coste sorrentina e amalfitana dal libro 2018 di Giovanni Visetti, in un unico link: apri o scarica ogni tavola in WebP.">
<link rel="canonical" href="https://sentieri-penisola.vercel.app/cartine/coste-sorrentina-amalfitana/">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>body{margin:0;font-family:Inter,system-ui,sans-serif;background:#edf2ec;color:#14261c;line-height:1.65}header{background:linear-gradient(135deg,#0b2e21,#14532d 58%,#0f766e);color:#fff;padding:34px 20px 42px}header .in,main,footer div{max-width:1180px;margin:auto}.kick{color:#d9f99d;font-family:Archivo,sans-serif;font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:12px}h1{font-family:Archivo,sans-serif;font-size:clamp(32px,6vw,58px);line-height:1.02;letter-spacing:-.03em;margin:12px 0}.sub{color:#e7f5e9;font-size:18px;margin:0;max-width:44em}main{padding:22px 20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}.plate{background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 14px 34px rgba(11,46,33,.12)}.plate img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#dcefe2}.pbody{padding:16px 18px 18px}.pbody h2{font-family:Archivo,sans-serif;margin:0 0 12px;font-size:22px}.actions{display:flex;gap:8px;flex-wrap:wrap}.btn{display:inline-flex;align-items:center;min-height:44px;background:#166534;color:#fff;border:2px solid #166534;padding:8px 14px;border-radius:999px;text-decoration:none;font-family:Archivo,sans-serif;font-weight:800;font-size:14px}.btn.alt{background:#fff;color:#14532d}.btn:focus-visible,a:focus-visible{outline:3px solid #f97316;outline-offset:3px}.note{background:#fff;border-radius:18px;padding:18px 20px;margin:0 0 18px}footer{padding:0 20px 38px;color:#52665a}.homelink{display:inline-flex;align-items:center;gap:6px;color:#0b2e21;background:#a3e635;font-family:Archivo,sans-serif;font-weight:800;font-size:14px;text-decoration:none;padding:9px 16px;border-radius:999px;margin-bottom:18px}.homelink:hover{background:#f97316;color:#fff}.homelink:focus-visible{outline:3px solid #f97316;outline-offset:3px}@media(max-width:620px){.grid{grid-template-columns:1fr}.actions .btn{flex:1;justify-content:center}}</style></head>
<body><header><div class="in"><a class="homelink" href="/" aria-label="Torna alla home">⌂ Home · Sentieri della Penisola</a><div class="kick">Cartine · libro 2018 · un solo link</div><h1>Coste sorrentina e amalfitana</h1><p class="sub">Le 11 tavole cartografiche della costa da Sorrento ad Amalfi, dal libro 2018 di Giovanni Visetti. Scegli la tavola: si apre a tutto schermo e puoi scaricarla in WebP per usarla offline.</p></div></header>
<main><p class="note">Sono tavole di orientamento del territorio, non tracce GPS: prima di camminare controlla meteo, chiusure e segnaletica. <a href="/percorsi/libri/coste2018/">Pagina del libro 2018</a> · <a href="/#cartine">Tutte le cartine</a></p><div class="grid">${cards}</div></main>
<footer><div><a href="/">← Sentieri della Penisola</a> · Tavole © Giovanni Visetti, archivio Giovis.</div></footer></body></html>`};
const write=(rel,buf)=>{
 if(/\.html?$/i.test(rel)){pageUrls.push(cleanUrl(rel));
  const out=path.join('dist/percorsi',slugPath(rel),'index.html');
  fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,internalize(buf,rel));}
 else{const out=path.join('dist/media',rel); const mara=maraByFile.get(rel); if(mara){const v=path.join('dist',mara.section,mara.slug,'index.html');fs.mkdirSync(path.dirname(v),{recursive:true});fs.writeFileSync(v,maraLanding(mara));pageUrls.push(maraUrl(mara));} if(isMap(rel)){const v=path.join('dist/cartine',mapSlug(rel),'index.html');fs.mkdirSync(path.dirname(v),{recursive:true});fs.writeFileSync(v,mapViewer(rel));pageUrls.push(cleanUrl(rel));}
  fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,buf);}};
const files=walk('giovis-encoded');let n=0;const done=new Set();
for(const f of files){
 // Vecchie immagini jpg/gif/png: sostituite dalle versioni .webp.b64
 if(/\.(?:jpe?g|gif|png)\.b64$/i.test(f))continue;
 const m=f.match(/^(.*\.b64)\.part(\d+)$/);
 if(m){ if(done.has(m[1]))continue; done.add(m[1]);
  const parts=files.filter(x=>x.startsWith(m[1]+'.part')).sort((a,b)=>+a.split('.part')[1]-+b.split('.part')[1]);
  const rel=path.relative('giovis-encoded',m[1]).replace(/\.b64$/,'');
  write(rel,Buffer.from(parts.map(p=>fs.readFileSync(p,'utf8')).join(''),'base64'));n++;continue;}
 const rel=path.relative('giovis-encoded',f).replace(/\.b64$/,'');
 write(rel,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));n++;}
let posters=0;
if(fs.existsSync('posters'))for(const f of walk('posters')){
 if(!/\.b64$/i.test(f))continue;
 const rel=path.relative('posters',f).replace(/\.b64$/,'');
 const out=path.join('dist/posters',rel);
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,Buffer.from(fs.readFileSync(f,'utf8'),'base64'));posters++;}
fs.mkdirSync('dist/cartine/coste-sorrentina-amalfitana',{recursive:true});
fs.writeFileSync('dist/cartine/coste-sorrentina-amalfitana/index.html',costePage());
pageUrls.push('/cartine/coste-sorrentina-amalfitana/');
fs.writeFileSync('dist/index.html',cleanIndex());
const urls=['/',...[...new Set(pageUrls)].sort()];
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>https://sentieri-penisola.vercel.app'+u+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: https://sentieri-penisola.vercel.app/sitemap.xml\n');
console.log('decoded',n,'posters',posters,'cleanUrls',urls.length-1);
