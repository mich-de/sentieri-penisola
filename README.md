# Sentieri della Penisola

Sito unico: **https://sentieri-penisola.vercel.app/** (non esistono altri siti:
`sentieri-penisola-git.vercel.app` redirige qui).

Sito moderno bilingue IT/EN per consultare sentieri, cartine e guide della penisola sorrentina e dintorni.

**Fonte e credito:** informazioni, pagine, cartine e PDF di **Giovanni Visetti — giovis.com**, qui riorganizzati per facilitarne la consultazione. I contenuti restano dell'autore. Le descrizioni originali sono caricate **dentro questo sito** con URL puliti SEO (`/percorsi/<slug>/`, cartine/PDF in `/media/…`): niente pagine `.htm` esposte e nessun link manda a giovis.com. I vecchi URL `/giovis/*.htm` redirigono 301 ai nuovi.

Un'idea di Michele De Angelis · mdeangelis.me

## Struttura
- `index.html` — sito bilingue (ricerca, filtri, sentieri, archivio, eventi)
- `giovis-encoded/` — file Giovis (pagine, PDF, cartine/QR) in base64, perché il push via connettore accetta solo testo; `scripts/decode.mjs` li ripristina in build Vercel come pagine pulite `dist/percorsi/<slug>/index.html` (canonical + `sitemap.xml`/`robots.txt` generati) e asset `dist/media/…`, riscrive tutti i link interni/a giovis.com verso gli URL puliti e reimpagina ogni pagina come scheda hiking moderna (itinerario, dati tecnici, sezioni, cartina, galleria) sciogliendo la tabella FrontPage, senza riscrivere le descrizioni originali di Giovanni Visetti.
- `data/maratrail-pdf.json` — nomi umani e descrizioni semplici IT/EN dei 15 PDF MaraTrail; le schede `/cartine/<slug>/` e `/programmi/<slug>/` spiegano cosa contiene il PDF prima di aprirlo/scaricarlo.
- `vercel.json` — cleanUrls/trailingSlash, redirect 301 dei vecchi `/giovis/*.htm` → `/percorsi/<slug>/` e asset → `/media/…`, redirect dell'host `sentieri-penisola-git.vercel.app` sul sito unico.

## Pubblicazione
Push su GitHub `mich-de/sentieri-penisola` (main) → build Vercel. Il dominio
pubblico è `sentieri-penisola.vercel.app`: dopo un push va riassegnato
l'alias al nuovo deployment (assign_alias) finché il dominio non viene
spostato definitivamente sul progetto Git dalla dashboard Vercel.

## Dati da GitHub, Vercel solo per il codice (dal 14/12/2026)
Per non restare bloccati dal limite deploy Vercel (100/giorno):
- I dati aggiornabili della home stanno in `data/home-data.json` (archivio `D`,
  preferiti `FAV`, sentieri `T`, Wikiloc `W`, catalogo `MEDIA`/`MTHUMB`/`MTITLE`,
  sezione eventi/passeggiate `eventsHtml`). La home su Vercel li carica a runtime
  da `raw.githubusercontent.com/mich-de/sentieri-penisola/main/data/home-data.json`
  (CORS aperto, cache-bust al minuto, timeout 4s) e ri-renderizza; se GitHub non
  risponde usa la copia incorporata in `index.html`: mai pagina vuota.
- **Aggiornare un contenuto senza deploy:** modificare solo `data/home-data.json`
  (e/o `posters/**`, `README.md`) e pushare su `main`: `ignoreCommand` in
  `vercel.json` salta il build quando cambiano solo dati/poster/README
  (exit 0 = skip; se `HEAD^` manca, il comando fallisce e Vercel builda: sicuro).
  La home vede il nuovo dato entro ~1 minuto. Nuove locandine eventi: riferirle in
  `eventsHtml` con URL raw GitHub (WebP) finché non c'è un deploy.
- **Richiede ancora un deploy Vercel:** codice/grafica/struttura (`index.html`,
  `scripts/`, `vercel.json`), le pagine generate `/percorsi/`, `/cartine/`,
  `/media/` dall'archivio Giovis (`giovis-encoded/`) e la copia fallback incorporata.
  Dopo un deploy va riassegnato l'alias `sentieri-penisola.vercel.app` (vedi sopra).
