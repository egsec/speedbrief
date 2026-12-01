[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · **日本語** · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Chrome 拡張機能（Manifest V3）。現在のページで Google PageSpeed Insights の監査を実行し、結果を Claude Code 向けの `CLAUDE.md` 修正プランに変換します。サイト全体モードでは主要ページを最大 10 件（モバイル + デスクトップ、3 回実行の中央値）監査し、1 つの統合ブリーフを生成します。

## インストール（パッケージ化されていない拡張機能）

1. このリポジトリをクローンします。
2. `chrome://extensions` を開き、**Developer mode** を有効にします。
3. **Load unpacked** をクリックし、リポジトリのフォルダを選択します。

## 使い方

1. 任意の http/https ページを開き、SpeedBrief のアイコンをクリックします。
2. モバイルまたはデスクトップを選び、分析をクリックします。
3. 生成された `CLAUDE.md` ブリーフをプロジェクトにコピーします。

## PageSpeed API キー（任意）

キーがないと Google はすぐにリクエストを制限します。Google Cloud Console で無料のキーを作成し（"PageSpeed Insights API" を有効化）、ポップアップに貼り付けてください。キーはお使いのブラウザの `chrome.storage.local` にのみ保存されます。

## 権限

| 権限 | 理由 |
|---|---|
| `activeTab`, `scripting` | 現在のタブの URL を読み取り、サイトのスタックを検出するため |
| `storage` | 結果、戦略、API キーをローカルに保存するため |
| `https://www.googleapis.com/*` | PageSpeed Insights API を呼び出すため |

参照: [PRIVACY.md](../PRIVACY.md).

## 構成

- `manifest.json`: 拡張機能のマニフェスト
- `background.js`: service worker、監査を実行
- `lib.js`: PSI クライアント、要約、ブリーフ生成
- `popup.html` / `popup.js`: UI

ビルド手順なし、依存関係なし。

## ライセンス

[MIT](../LICENSE)
