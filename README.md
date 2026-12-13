# Sentieri della Penisola

Sito moderno bilingue IT/EN per consultare sentieri, cartine e guide della penisola sorrentina e dintorni.

**Fonte e credito:** informazioni, pagine, cartine e PDF di **Giovanni Visetti — giovis.com**, qui riorganizzati per facilitarne la consultazione. I contenuti restano dell'autore; per l'originale vedi https://www.giovis.com/

Un'idea di Michele De Angelis · mdeangelis.me

## Struttura
- `index.html` — sito bilingue (ricerca, filtri, sentieri, archivio)
- `giovis-encoded/` — 316 file Giovis (218 pagine, 49 PDF, cartine/QR) in base64, perché il push via connettore accetta solo testo; `scripts/decode.mjs` li ripristina in `dist/giovis/` in build Vercel.
- Le foto non-cartina restano linkate all'originale giovis.com.
