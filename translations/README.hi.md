[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · **हिन्दी**

# SpeedBrief

Chrome एक्सटेंशन (Manifest V3)। यह मौजूदा पेज पर Google PageSpeed Insights ऑडिट चलाता है और नतीजे को Claude Code के लिए `CLAUDE.md` सुधार योजना में बदल देता है। पूरा-साइट मोड अधिकतम 10 मुख्य पेजों का ऑडिट करता है (मोबाइल + डेस्कटॉप, 3 रन का मध्यक) और एक संयुक्त brief बनाता है।

## इंस्टॉल (unpacked)

1. इस रिपॉज़िटरी को क्लोन करें।
2. `chrome://extensions` खोलें और **Developer mode** चालू करें।
3. **Load unpacked** पर क्लिक करें और रिपॉज़िटरी फ़ोल्डर चुनें।

## उपयोग

1. कोई भी http/https पेज खोलें और SpeedBrief आइकन पर क्लिक करें।
2. मोबाइल या डेस्कटॉप चुनें और विश्लेषण पर क्लिक करें।
3. बना हुआ `CLAUDE.md` brief अपने प्रोजेक्ट में कॉपी करें।

## PageSpeed API कुंजी (वैकल्पिक)

कुंजी के बिना Google जल्दी ही अनुरोधों को सीमित कर देता है। Google Cloud Console में मुफ़्त कुंजी बनाएँ ("PageSpeed Insights API" सक्षम करें) और उसे पॉपअप में चिपकाएँ। यह केवल आपके ब्राउज़र के `chrome.storage.local` में सहेजी जाती है।

## अनुमतियाँ

| अनुमति | कारण |
|---|---|
| `activeTab`, `scripting` | मौजूदा टैब का URL पढ़ना और साइट का स्टैक पहचानना |
| `storage` | नतीजे, रणनीति और आपकी API कुंजी स्थानीय रूप से सहेजना |
| `https://www.googleapis.com/*` | PageSpeed Insights API को कॉल करना |

देखें [PRIVACY.md](../PRIVACY.md).

## संरचना

- `manifest.json`: एक्सटेंशन मैनिफ़ेस्ट
- `background.js`: service worker, ऑडिट चलाता है
- `lib.js`: PSI क्लाइंट, सार, brief निर्माण
- `popup.html` / `popup.js`: यूज़र इंटरफ़ेस

कोई बिल्ड चरण नहीं, कोई निर्भरता नहीं।

## लाइसेंस

[MIT](../LICENSE)
