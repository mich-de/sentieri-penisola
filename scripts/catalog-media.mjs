// Catalogo ragionato di TUTTI i media Giovis (WebP + PDF, originali duplicati esclusi).
// Classificazione da esperto del territorio: tipo, area, luogo, pagina collegata.
// Output: data/media-catalog.json + data/media-catalog.csv
import fs from 'node:fs';import path from 'node:path';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const MARA=JSON.parse(fs.readFileSync('data/maratrail-pdf.json','utf8'));
const maraByFile=new Map(MARA.map(x=>[x.file,x]));
const maraByBase=new Map(MARA.map(x=>[x.file.split('/').pop().toLowerCase(),x]));
const maraOf=m=>maraByFile.get(m)||(/\.pdf$/i.test(m)?maraByBase.get(m.split('/').pop().toLowerCase()):null);
const media=walk('giovis-encoded').filter(f=>f.endsWith('.b64')).map(f=>f.slice('giovis-encoded/'.length,-4))
  .filter(f=>/\.(webp|pdf)$/i.test(f)).sort();
// pagine che citano ogni media (contesto)
const pages=walk('giovis').filter(f=>/\.html?$/i.test(f)).map(f=>[f.slice('giovis/'.length),fs.readFileSync(f,'latin1').toLowerCase()]);
const refsOf=m=>{const base=(m.endsWith('.webp')?m.slice(0,-5):m).toLowerCase();
  return pages.filter(([,t])=>t.includes(base)||t.includes(m.toLowerCase())).map(([r])=>r);};
const slugSeg=x=>{try{x=decodeURIComponent(x)}catch{}return x.replace(/\.html?$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')};
const slugPath=rel=>rel.split('/').map(slugSeg).filter(Boolean).join('/');
const PHOTOS=new Set(['maps/147082.jpg.webp','maps/147099.jpg.webp']);
const isMapViewer=rel=>!PHOTOS.has(rel)&&/(^|\/)(maps|trailmaps|QR)\//i.test(rel)&&/\.webp$/i.test(rel);
const urlOf=rel=>maraOf(rel)?'/'+maraOf(rel).section+'/'+maraOf(rel).slug+'/':isMapViewer(rel)?'/cartine/'+slugPath(rel.replace(/\.webp$/i,''))+'/':'/media/'+rel.split('/').map(encodeURIComponent).join('/');
const PS='Penisola Sorrentina',CA='Costiera Amalfitana',ML='Monti Lattari e Faito',CP='Capri',
      PA='Penisola Sorrentina e Costiera Amalfitana',ES='Estero — viaggi e orientamento',NG='Non geografico',CM='Campania';
// override puntuali: file -> [titolo,tipo,area,luogo]
const O={
 'maps/147082.jpg.webp':['Teide, Las Cañadas (foto)','Foto',ES,'Tenerife'],
 'maps/147099.jpg.webp':['Teide, Las Cañadas (foto)','Foto',ES,'Tenerife'],
 'maps/AKLDomain.gif.webp':['Auckland Domain — cartina orientamento','Cartina orientamento',ES,'Auckland, Nuova Zelanda'],
 'maps/AucklandDomaincourse.jpg.webp':['Auckland Domain — percorso orientamento','Cartina orientamento',ES,'Auckland, Nuova Zelanda'],
 'maps/HiFosterMAP.gif.webp':['Foster, Hawaii — cartina orientamento','Cartina orientamento',ES,'Hawaii'],
 'maps/HiHooMAP.gif.webp':['Hoo, Hawaii — cartina orientamento','Cartina orientamento',ES,'Hawaii'],
 'maps/HiKokoMAP.gif.webp':['Koko, Hawaii — cartina orientamento','Cartina orientamento',ES,'Hawaii'],
 'maps/DESERTOdefE.gif.webp':['Giro del Deserto','Cartina percorso',PS,'Deserto, Massa Lubrense'],
 'maps/giroDESERTOdef400.gif.webp':['Giro del Deserto (400)','Cartina percorso',PS,'Deserto, Massa Lubrense'],
 'maps/planner.jpg.webp':['Hike Planner — i 7 preferiti','Cartina generale',PA,'Penisola e Costiera'],
 'maps/vuallprint.jpg.webp':['Tutti i sentieri fino a Punta Campanella','Cartina generale',PS,'Massa Lubrense — Punta Campanella'],
 'maps/capotese.jpg.webp':['Montepertuso — Santa Maria del Castello','Cartina percorso',CA,'Montepertuso, Positano'],
 'maps/pozzoforest.jpg.webp':['Montepertuso — Santa Maria del Castello (bosco)','Cartina percorso',CA,'Montepertuso, Positano'],
 'maps/slazsca.gif.webp':['San Lazzaro — Pogerola','Cartina percorso',CA,'Agerola — Amalfi'],
 'maps/w4.gif.webp':['Da Colli di Fontanelle','Cartina percorso',PS,'Colli di Fontanelle, Sant\u2019Agata'],
 'maps/profMolare.gif.webp':['Profilo altimetrico del Molare','Profilo altimetrico',ML,'Monte Molare, Monti Lattari'],
 'maps/pineta6marzo.jpg.webp':['Pineta di San Costanzo','Cartina percorso',PS,'San Costanzo, Massa Lubrense'],
 'pinetasc.gif.webp':['Pineta di San Costanzo','Cartina percorso',PS,'San Costanzo, Massa Lubrense'],
 'maps/pinetasc.jpg.webp':['Pineta di San Costanzo','Cartina percorso',PS,'San Costanzo, Massa Lubrense'],
 'maps/13 detour.jpg.webp':['Deviazione percorso 13','Cartina percorso',PS,'Penisola Sorrentina'],
 'maps/jersolo.gif.webp':['Baia di Ieranto','Cartina percorso',PS,'Ieranto, Massa Lubrense'],
 'maps/bomcapmur.gif.webp':['Bomerano — Capomuro','Cartina percorso',CA,'Bomerano, Agerola'],
 'maps/wsmcmol.gif.webp':['Santa Maria del Castello — Molare','Cartina percorso',ML,'Monti Lattari'],
 'maps/wsmcpos.gif.webp':['Santa Maria del Castello — Positano','Cartina percorso',CA,'Positano'],
 'maps/wziro.gif.webp':['Monte Ziro','Cartina percorso',CA,'Amalfi — Atrani'],
 'maps/SirenuseTrail975.gif.webp':['Sentiero delle Sirenuse','Cartina percorso',PS,'Sant\u2019Agata — Torca'],
 'maps/MassacentroAvenza.gif.webp':['Massa Lubrense centro (Avenza)','Cartina generale',PS,'Massa Lubrense'],
 'maps/sorrcentroTOL.gif.webp':['Sorrento centro (Tolomeo)','Cartina generale',PS,'Sorrento'],
 'maps/SorrSAgnML2021.gif.webp':['Sorrento, Sant\u2019Agnello e Massa Lubrense 2021','Cartina generale',PS,'Sorrento — Massa Lubrense'],
 'maps/Tolomeo2022sud.gif.webp':['Progetto Tolomeo — Sud 2022','Cartina generale',PA,'Penisola e Costiera'],
 'maps/Tolomeo2018.gif.webp':['Progetto Tolomeo 2018','Cartina generale',PA,'Penisola e Costiera'],
 'maps/Tolomeo2018.jpg.webp':['Progetto Tolomeo 2018 (versione JPG)','Cartina generale',PA,'Penisola e Costiera'],
 'maps/promontoriumorig.jpg.webp':['Promontorium Minervae — originale','Cartina generale',PS,'Punta Campanella'],
 'maps/trekurbanoSorrento.gif.webp':['Trekking urbano Sorrento','Cartina percorso',PS,'Sorrento'],
 'maps/trekurbanoSAgnello.gif.webp':['Trekking urbano Sant\u2019Agnello','Cartina percorso',PS,'Sant\u2019Agnello'],
 'maps/SA-MasBagnulo1.gif.webp':['Sant\u2019Agata — Massa — Bagnulo','Cartina percorso',PS,'Sant\u2019Agata, Massa Lubrense'],
 'trailmaps/1capri180.gif.webp':['Preferite 1 · Capri','Cartina percorso',CP,'Capri'],
 'trailmaps/2Campscos170.gif.webp':['Preferite 2 · Campanella e Scoglio','Cartina percorso',PS,'Punta Campanella'],
 'trailmaps/3sirenuseRec200.gif.webp':['Preferite 3 · Sirenuse','Cartina percorso',PS,'Sant\u2019Agata'],
 'trailmaps/4Colli-SMC200.gif.webp':['Preferite 4 · Colli e Santa Maria del Castello','Cartina percorso',PS,'Colli di Fontanelle'],
 'trailmaps/5SMC-Bom200.gif.webp':['Preferite 5 · Santa Maria del Castello e Bomerano','Cartina percorso',CA,'Agerola'],
 'trailmaps/6Faito200.gif.webp':['Preferite 6 · Monte Faito','Cartina percorso',ML,'Monte Faito'],
 'trailmaps/7Ferr200.gif.webp':['Preferite 7 · Ferrata e Lattari','Cartina percorso',ML,'Monti Lattari'],
};
const EXTRA={
 'maratrail/maratrail/AT1305x760.gif.webp':{titolo:'Animal Trail Agerola — anello di 50 km (2010)',titoloEn:'Animal Trail Agerola — 50 km loop (2010)',tipo:'Cartina percorso',area:CA,luogo:'Bomerano, Agerola — Santa Maria del Castello — Nocelle, Positano',anno:'2010',pagina:'/percorsi/maratrail/maratrail/animtrail/',descrizione:'Cartina storica del percorso ad anello di 50 km con partenza e arrivo a Bomerano, Agerola: San Lazzaro, Monte Rotondo, Santa Maria ai Monti, Crocella, Santa Maria del Castello, Montepertuso, Nocelle e Sentiero degli Dei. Non è una traccia GPS: verifica sempre condizioni e chiusure.',descrizioneEn:'Historical map of the 50 km loop starting and finishing in Bomerano, Agerola: San Lazzaro, Monte Rotondo, Santa Maria ai Monti, Crocella, Santa Maria del Castello, Montepertuso, Nocelle and the Path of the Gods. It is not a GPS track: always check current conditions and closures.'}
};
const titleize=f=>{const t=f.split('/').pop().replace(/\.(gif|jpg|pdf)(\.webp)?$/i,'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]+/g,' ').trim();return t.charAt(0).toUpperCase()+t.slice(1)};
function classify(m){
  const mara=maraOf(m);if(mara)return[mara.title,mara.type,mara.area,mara.place];
  if(EXTRA[m])return[EXTRA[m].titolo,EXTRA[m].tipo,EXTRA[m].area,EXTRA[m].luogo];
  if(O[m])return O[m];
  const pdf=/\.pdf$/i.test(m), low=m.toLowerCase();
  if(m.startsWith('costeSorrentoAmalfi/')){const n=m.match(/map(\d+)/)[1];
    return[`Coste sorrentina e amalfitana — tavola ${n} (libro 2018)`,'Cartina generale',PA,'Costa da Sorrento ad Amalfi'];}
  if(m.startsWith('travels/'))return[titleize(m)+' — orientamento/viaggio',/\.jpg\.webp$/.test(m)&&/^travels\/\d+\.jpg/.test(m)?'Foto':'Cartina orientamento',ES,m.includes('Hawaii')?'Hawaii':m.includes('port')?'Portogallo':'Viaggi'];
  if(m.startsWith('Teide/'))return[titleize(m),/\.jpg\.webp$/.test(m)?'Foto':'Cartina percorso',ES,'Teide, Tenerife'];
  if(m.startsWith('ML/'))return[titleize(m)+' (foto)','Foto',PS,'Massa Lubrense'];
  if(m.startsWith('faito/')||m.startsWith('altro/'))return[titleize(m)+' (foto)','Foto',ML,'Conocchia, Monte Faito'];
  if(m.startsWith('jer/'))return[titleize(m)+' (foto)','Foto',PS,'Baia di Ieranto, Massa Lubrense'];
  if(m.startsWith('dei/'))return[titleize(m)+' (foto)','Foto',CA,'Sentiero degli Dei'];
  if(m.startsWith('selia/'))return[titleize(m)+' (foto)','Foto',PS,'Selia'];
  if(m==='capri/scalafenicia.jpg.webp')return['Scala Fenicia (foto)','Foto',CP,'Capri — Anacapri'];
  if(m.startsWith('hpage/MCE'))return['Escher — '+titleize(m).replace(/^MCE ?/,''),'Grafica',NG,'M.C. Escher'];
  if(/banner|bnr|HOME07|med200|gvtrav/.test(m))return[titleize(m),'Banner/logo',NG,'Grafica del sito originale'];
  if(m.startsWith('cine/'))return['Cinema — elenco film '+titleize(m),'PDF — documento',NG,'Cinema'];
  if(m.startsWith('libri/'))return[titleize(m),'PDF — libro',PA,'Libri di Giovanni Visetti'];
  if(m.startsWith('pizz/'))return[titleize(m),'PDF — documento',PS,'Sirenuse / atti'];
  if(m.startsWith('capri/'))return['Capri '+(/CapriE/.test(m)?'Est':/CapriM/.test(m)?'centrale':'Ovest'),'PDF — cartina',CP,'Capri'];
  if(m.startsWith('QR/')){const n=({Faito:'Monte Faito',campanella:'Punta Campanella',capri:'Capri',dei:'Sentiero degli Dei',mulini:'Valle dei Mulini',sirenuse:'Sirenuse',sorrento:'Sorrento',tolomeo3k:'Tolomeo 3000'})[titleize(m).replace(/2015/g,'').trim()]||titleize(m).replace(/2015/g,'').trim();
    return pdf?[n+' — codici QR','PDF — documento',PA,'Mappe QR offline']:[n+' · mappa QR 2015','Cartina percorso',
      /capri/i.test(m)?CP:/dei|mulini/i.test(m)?CA:/faito/i.test(m)?ML:PS,n];}
  if(m.startsWith('maratrail/')){
    const area=/capri/i.test(m)?CP:/dei|mulini|bom|frana/i.test(m)?CA:/faito/i.test(m)?ML:PA;
    return[titleize(m)+' · MaraTrail',pdf?'PDF — cartina':'Cartina percorso',area,'MaraTrail'];}
  if(m.startsWith('hpage/'))return[titleize(m),pdf?'PDF — libro':'Foto',/pathgods/i.test(m)?CA:NG,/pathgods/i.test(m)?'Sentiero degli Dei':''];
  if(m.startsWith('maps/')){
    const area=/capri/i.test(m)?CP:/dei|mulini|bom|ziro|cerreto|snicola|palm/i.test(m)?CA:/faito|mol|conocchia/i.test(m)?ML:PS;
    return[titleize(m),pdf?'PDF — cartina':'Cartina percorso',area,''];}
  return[titleize(m),pdf?'PDF — documento':'Foto',NG,''];
}
const seen=new Map();
const catalog=media.map(m=>{
  const [titolo,tipo,area,luogo]=classify(m);
  const refs=refsOf(m);
  const key=titolo.toLowerCase().replace(/ \(versione jpg\)| · maratrail/g,'');
  const dup=seen.has(key)&&!/tavola|preferite/.test(titolo)?seen.get(key):null;
  if(!dup)seen.set(key,m);
  const mara=maraOf(m),extra=EXTRA[m];return{file:m,titolo,...(mara?{titoloEn:mara.titleEn,descrizione:mara.desc,descrizioneEn:mara.descEn,pagine:mara.pages}:extra?{titoloEn:extra.titoloEn,descrizione:extra.descrizione,descrizioneEn:extra.descrizioneEn}:{}),tipo,area,luogo,formato:/\.pdf$/i.test(m)?'PDF':'WebP',
    anno:extra?.anno||(m.match(/20\d\d/)||[''])[0],url:urlOf(m),
    pagina:extra?.pagina||(refs.length?'/percorsi/'+slugPath(refs[0])+'/':''),
    inCartine:!dup&&/^(Cartina|PDF — cartina|Profilo)/.test(tipo)&&area!==ES&&area!==NG, // duplicati (stesso PDF in capri/ e maratrail/maps/) fuori dall'elenco
    ...(dup?{duplicatoDi:dup}:{})};
});
fs.mkdirSync('data',{recursive:true});
fs.writeFileSync('data/media-catalog.json',JSON.stringify(catalog,null,1));
const csv=['file;titolo;descrizione;tipo;area;luogo;formato;anno;url;pagina;inCartine',
 ...catalog.map(c=>[c.file,c.titolo,(c.descrizione||'').replace(/;/g,','),c.tipo,c.area,c.luogo,c.formato,c.anno,c.url,c.pagina,c.inCartine?'si':'no'].join(';'))].join('\n');
fs.writeFileSync('data/media-catalog.csv',csv+'\n');
const count=k=>Object.fromEntries([...catalog.reduce((a,c)=>a.set(c[k],(a.get(c[k])||0)+1),new Map())].sort((a,b)=>b[1]-a[1]));
console.log('totale',catalog.length,'inCartine',catalog.filter(c=>c.inCartine).length,'duplicati',catalog.filter(c=>c.duplicatoDi).length);
console.log('tipo',count('tipo'));console.log('area',count('area'));
