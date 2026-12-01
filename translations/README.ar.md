[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · **العربية** · [हिन्दी](README.hi.md)

# SpeedBrief

إضافة Chrome (Manifest V3). تُشغّل تدقيق Google PageSpeed Insights على الصفحة الحالية وتحوّل النتيجة إلى خطة إصلاح بصيغة `CLAUDE.md` لاستخدامها مع Claude Code. يدقّق وضع الموقع الكامل حتى 10 صفحات رئيسية (جوال + حاسوب، الوسيط من 3 تشغيلات) وينتج brief واحدًا مجمّعًا.

## التثبيت (إضافة غير مغلّفة)

1. انسخ هذا المستودع (clone).
2. افتح `chrome://extensions` وفعّل **Developer mode**.
3. اضغط **Load unpacked** واختر مجلد المستودع.

## الاستخدام

1. افتح أي صفحة http/https ثم اضغط على أيقونة SpeedBrief.
2. اختر الجوال أو الحاسوب ثم اضغط تحليل.
3. انسخ brief `CLAUDE.md` الناتج إلى مشروعك.

## مفتاح PageSpeed API (اختياري)

بدون مفتاح تقيّد Google الطلبات بسرعة. أنشئ مفتاحًا مجانيًا في Google Cloud Console (فعّل "PageSpeed Insights API") والصقه في النافذة المنبثقة. يُخزَّن فقط في `chrome.storage.local` داخل متصفحك.

## الأذونات

| الإذن | السبب |
|---|---|
| `activeTab`, `scripting` | قراءة عنوان URL للتبويب الحالي واكتشاف تقنيات الموقع |
| `storage` | حفظ النتائج والاستراتيجية ومفتاح API محليًا |
| `https://www.googleapis.com/*` | استدعاء PageSpeed Insights API |

انظر [PRIVACY.md](../PRIVACY.md).

## البنية

- `manifest.json`: ملف manifest للإضافة
- `background.js`: service worker، ينفّذ التدقيقات
- `lib.js`: عميل PSI، التلخيص، توليد brief
- `popup.html` / `popup.js`: الواجهة

بدون خطوة بناء وبدون اعتماديات.

## الرخصة

[MIT](../LICENSE)
