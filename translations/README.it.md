[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · **Italiano** · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Estensione Chrome (Manifest V3). Esegue un audit Google PageSpeed Insights sulla pagina corrente e lo trasforma in un piano di correzioni `CLAUDE.md` per Claude Code. La modalità sito completo verifica fino a 10 pagine chiave (mobile + desktop, mediana di 3 esecuzioni) e produce un unico brief combinato.

## Installazione (non pacchettizzata)

1. Clona questo repository.
2. Apri `chrome://extensions` e attiva **Developer mode**.
3. Clicca **Load unpacked** e seleziona la cartella del repository.

## Utilizzo

1. Apri una pagina http/https e clicca sull'icona di SpeedBrief.
2. Scegli mobile o desktop e avvia l'analisi.
3. Copia il brief `CLAUDE.md` generato nel tuo progetto.

## Chiave API PageSpeed (facoltativa)

Senza chiave Google limita presto le richieste. Crea una chiave gratuita in Google Cloud Console (abilita "PageSpeed Insights API") e incollala nel popup. Viene salvata solo in `chrome.storage.local` nel tuo browser.

## Permessi

| Permesso | Motivo |
|---|---|
| `activeTab`, `scripting` | Leggere l'URL della scheda corrente e rilevare lo stack del sito |
| `storage` | Salvare in locale risultati, strategia e chiave API |
| `https://www.googleapis.com/*` | Chiamare l'API PageSpeed Insights |

Vedi [PRIVACY.md](../PRIVACY.md).

## Struttura

- `manifest.json`: manifest dell'estensione
- `background.js`: service worker, esegue gli audit
- `lib.js`: client PSI, riepilogo, generazione del brief
- `popup.html` / `popup.js`: interfaccia

Nessun passaggio di build, nessuna dipendenza.

## Licenza

[MIT](../LICENSE)
