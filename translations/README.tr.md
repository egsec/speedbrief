[English](../README.md) · **Türkçe** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Chrome eklentisi (Manifest V3). Geçerli sayfada Google PageSpeed Insights denetimi çalıştırır ve sonucu Claude Code'a verebileceğin bir `CLAUDE.md` düzeltme planına dönüştürür. Tüm site modu en fazla 10 önemli sayfayı denetler (mobil + masaüstü, 3 çalıştırmanın medyanı) ve tek bir birleşik brief üretir.

## Kurulum (paketlenmemiş)

1. Bu repoyu klonla.
2. `chrome://extensions` adresini aç, **Developer mode**'u etkinleştir.
3. **Load unpacked** ile repo klasörünü seç.

## Kullanım

1. Herhangi bir http/https sayfası aç, SpeedBrief simgesine tıkla.
2. Mobil veya masaüstü seç, analiz et'e tıkla.
3. Oluşan `CLAUDE.md` brief'ini projene kopyala.

## PageSpeed API anahtarı (isteğe bağlı)

Anahtar olmadan Google istekleri hızla sınırlar. Google Cloud Console'da ücretsiz bir anahtar oluştur ("PageSpeed Insights API"'yi etkinleştir) ve popup'a yapıştır. Yalnızca tarayıcında `chrome.storage.local` içinde saklanır.

## İzinler

| İzin | Neden |
|---|---|
| `activeTab`, `scripting` | Geçerli sekmenin URL'sini okumak ve sitenin teknolojisini tespit etmek |
| `storage` | Sonuçları, stratejiyi ve API anahtarını yerelde saklamak |
| `https://www.googleapis.com/*` | PageSpeed Insights API'yi çağırmak |

Bkz. [PRIVACY.md](../PRIVACY.md).

## Yapı

- `manifest.json`: eklenti manifesti
- `background.js`: service worker, denetimleri çalıştırır
- `lib.js`: PSI istemcisi, özetleme, brief üretimi
- `popup.html` / `popup.js`: arayüz

Derleme adımı yok, bağımlılık yok.

## Lisans

[MIT](../LICENSE)
