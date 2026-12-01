[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Extension Chrome (Manifest V3). Lance un audit Google PageSpeed Insights sur la page courante et le transforme en plan de correction `CLAUDE.md` pour Claude Code. Le mode site complet audite jusqu'à 10 pages clés (mobile + bureau, médiane de 3 exécutions) et produit un brief combiné.

## Installation (non empaquetée)

1. Clonez ce dépôt.
2. Ouvrez `chrome://extensions` et activez **Developer mode**.
3. Cliquez sur **Load unpacked** et sélectionnez le dossier du dépôt.

## Utilisation

1. Ouvrez une page http/https et cliquez sur l'icône SpeedBrief.
2. Choisissez mobile ou bureau, puis lancez l'analyse.
3. Copiez le brief `CLAUDE.md` généré dans votre projet.

## Clé API PageSpeed (facultative)

Sans clé, Google limite vite les requêtes. Créez une clé gratuite dans Google Cloud Console (activez "PageSpeed Insights API") et collez-la dans le popup. Elle n'est stockée que dans `chrome.storage.local` de votre navigateur.

## Autorisations

| Autorisation | Raison |
|---|---|
| `activeTab`, `scripting` | Lire l'URL de l'onglet actif et détecter la stack du site |
| `storage` | Enregistrer localement les résultats, la stratégie et votre clé API |
| `https://www.googleapis.com/*` | Appeler l'API PageSpeed Insights |

Voir [PRIVACY.md](../PRIVACY.md).

## Structure

- `manifest.json`: manifeste de l'extension
- `background.js`: service worker, exécute les audits
- `lib.js`: client PSI, synthèse, génération du brief
- `popup.html` / `popup.js`: interface

Aucune étape de build, aucune dépendance.

## Licence

[MIT](../LICENSE)
