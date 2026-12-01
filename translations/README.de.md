[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Chrome-Erweiterung (Manifest V3). Führt ein Google-PageSpeed-Insights-Audit für die aktuelle Seite aus und wandelt es in einen `CLAUDE.md`-Korrekturplan für Claude Code um. Der Ganze-Website-Modus prüft bis zu 10 wichtige Seiten (Mobil + Desktop, Median aus 3 Durchläufen) und erstellt ein gemeinsames Brief.

## Installation (entpackt)

1. Dieses Repository klonen.
2. `chrome://extensions` öffnen und **Developer mode** aktivieren.
3. **Load unpacked** wählen und den Repo-Ordner auswählen.

## Verwendung

1. Eine http/https-Seite öffnen und auf das SpeedBrief-Symbol klicken.
2. Mobil oder Desktop wählen und Analyse starten.
3. Das erzeugte `CLAUDE.md`-Brief in dein Projekt kopieren.

## PageSpeed-API-Schlüssel (optional)

Ohne Schlüssel drosselt Google Anfragen schnell. Erstelle in der Google Cloud Console einen kostenlosen Schlüssel ("PageSpeed Insights API" aktivieren) und füge ihn im Popup ein. Er wird nur in `chrome.storage.local` deines Browsers gespeichert.

## Berechtigungen

| Berechtigung | Grund |
|---|---|
| `activeTab`, `scripting` | URL des aktuellen Tabs lesen und den Stack der Website erkennen |
| `storage` | Ergebnisse, Strategie und API-Schlüssel lokal speichern |
| `https://www.googleapis.com/*` | Die PageSpeed-Insights-API aufrufen |

Siehe [PRIVACY.md](../PRIVACY.md).

## Struktur

- `manifest.json`: Manifest der Erweiterung
- `background.js`: Service Worker, führt Audits aus
- `lib.js`: PSI-Client, Zusammenfassung, Brief-Erzeugung
- `popup.html` / `popup.js`: Oberfläche

Kein Build-Schritt, keine Abhängigkeiten.

## Lizenz

[MIT](../LICENSE)
