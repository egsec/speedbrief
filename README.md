**English** · [Türkçe](translations/README.tr.md) · [Español](translations/README.es.md) · [Français](translations/README.fr.md) · [Deutsch](translations/README.de.md) · [Português (Brasil)](translations/README.pt-BR.md) · [Italiano](translations/README.it.md) · [Русский](translations/README.ru.md) · [日本語](translations/README.ja.md) · [한국어](translations/README.ko.md) · [简体中文](translations/README.zh-CN.md) · [العربية](translations/README.ar.md) · [हिन्दी](translations/README.hi.md)

# SpeedBrief

Chrome extension (Manifest V3). Runs a Google PageSpeed Insights audit on the current page and turns the result into a `CLAUDE.md` fix plan you can hand to Claude Code. A full-site mode audits up to 10 key pages (mobile + desktop, median of 3 runs) and produces one combined brief.

## Install (unpacked)

1. Clone this repo.
2. Open `chrome://extensions`, enable **Developer mode**.
3. **Load unpacked**, select the repo folder.

## Use

1. Open any http/https page, click the SpeedBrief icon.
2. Pick mobile or desktop, click analyze.
3. Copy the generated `CLAUDE.md` brief into your project.

## PageSpeed API key (optional)

Without a key, Google rate-limits requests quickly. Create a free key in Google Cloud Console (enable "PageSpeed Insights API") and paste it in the popup. It is stored only in `chrome.storage.local` in your browser.

## Permissions

| Permission | Why |
|---|---|
| `activeTab`, `scripting` | Read the current tab URL and detect the site's stack |
| `storage` | Save results, strategy and your API key locally |
| `https://www.googleapis.com/*` | Call the PageSpeed Insights API |

See [PRIVACY.md](PRIVACY.md).

## Structure

- `manifest.json`: extension manifest
- `background.js`: service worker, runs audits
- `lib.js`: PSI client, summarizing, brief generation
- `popup.html` / `popup.js`: UI

No build step, no dependencies.

## License

[MIT](LICENSE)
