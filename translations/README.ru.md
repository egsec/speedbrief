[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · **Русский** · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Расширение Chrome (Manifest V3). Запускает аудит Google PageSpeed Insights для текущей страницы и превращает результат в план исправлений `CLAUDE.md` для Claude Code. Режим «весь сайт» проверяет до 10 ключевых страниц (мобильная + десктопная версии, медиана из 3 запусков) и создаёт один общий бриф.

## Установка (распакованное расширение)

1. Клонируйте этот репозиторий.
2. Откройте `chrome://extensions` и включите **Developer mode**.
3. Нажмите **Load unpacked** и выберите папку репозитория.

## Использование

1. Откройте любую http/https-страницу и нажмите на значок SpeedBrief.
2. Выберите мобильную или десктопную версию и запустите анализ.
3. Скопируйте полученный бриф `CLAUDE.md` в свой проект.

## Ключ PageSpeed API (необязательно)

Без ключа Google быстро ограничивает запросы. Создайте бесплатный ключ в Google Cloud Console (включите "PageSpeed Insights API") и вставьте его во всплывающее окно. Он хранится только в `chrome.storage.local` вашего браузера.

## Разрешения

| Разрешение | Зачем |
|---|---|
| `activeTab`, `scripting` | Читать URL текущей вкладки и определять стек сайта |
| `storage` | Локально хранить результаты, стратегию и ключ API |
| `https://www.googleapis.com/*` | Обращаться к PageSpeed Insights API |

См. [PRIVACY.md](../PRIVACY.md).

## Структура

- `manifest.json`: манифест расширения
- `background.js`: service worker, выполняет аудиты
- `lib.js`: клиент PSI, сводка, генерация брифа
- `popup.html` / `popup.js`: интерфейс

Без этапа сборки и зависимостей.

## Лицензия

[MIT](../LICENSE)
