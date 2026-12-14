# Sentieri della Penisola

Sito unico: **https://sentieri-penisola.vercel.app/** (non esistono altri siti:
`sentieri-penisola-git.vercel.app` redirige qui).

Sito moderno bilingue IT/EN per consultare sentieri, cartine e guide della penisola sorrentina e dintorni.

**Fonte e credito:** informazioni, pagine, cartine e PDF di **Giovanni Visetti — giovis.com**, qui riorganizzati per facilitarne la consultazione. I contenuti restano dell'autore. Le descrizioni originali sono caricate **dentro questo sito** (`/giovis/…`): nessun link manda più a giovis.com.

Un'idea di Michele De Angelis · mdeangelis.me

## Struttura
- `index.html` — sito bilingue (ricerca, filtri, sentieri, archivio, eventi)
- `giovis-encoded/` — file Giovis (pagine, PDF, cartine/QR) in base64, perché il push via connettore accetta solo testo; `scripts/decode.mjs` li ripristina in `dist/giovis/` in build Vercel, riscrive i link a giovis.com verso le copie interne e stilizza ogni pagina `/giovis/*.htm` come il sito (carta/inchiostro, Fraunces/Newsreader, barra superiore e footer Sentieri), senza riscrivere le descrizioni originali.
- `vercel.json` — redirect permanente dell'host `sentieri-penisola-git.vercel.app` sul sito unico.

## Pubblicazione
Push su GitHub `mich-de/sentieri-penisola` (main) → build Vercel. Il dominio
pubblico è `sentieri-penisola.vercel.app`: dopo un push va riassegnato
l'alias al nuovo deployment (assign_alias) finché il dominio non viene
spostato definitivamente sul progetto Git dalla dashboard Vercel.
