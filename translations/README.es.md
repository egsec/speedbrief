[English](../README.md) · [Türkçe](README.tr.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Extensión de Chrome (Manifest V3). Ejecuta una auditoría de Google PageSpeed Insights en la página actual y la convierte en un plan de correcciones `CLAUDE.md` para Claude Code. El modo de sitio completo audita hasta 10 páginas clave (móvil + escritorio, mediana de 3 ejecuciones) y genera un único brief combinado.

## Instalación (sin empaquetar)

1. Clona este repositorio.
2. Abre `chrome://extensions` y activa **Developer mode**.
3. Pulsa **Load unpacked** y selecciona la carpeta del repositorio.

## Uso

1. Abre cualquier página http/https y haz clic en el icono de SpeedBrief.
2. Elige móvil o escritorio y pulsa analizar.
3. Copia el brief `CLAUDE.md` generado a tu proyecto.

## Clave de la API de PageSpeed (opcional)

Sin clave, Google limita las solicitudes enseguida. Crea una clave gratuita en Google Cloud Console (activa "PageSpeed Insights API") y pégala en el popup. Se guarda solo en `chrome.storage.local` de tu navegador.

## Permisos

| Permiso | Motivo |
|---|---|
| `activeTab`, `scripting` | Leer la URL de la pestaña actual y detectar el stack del sitio |
| `storage` | Guardar resultados, estrategia y tu clave de API en local |
| `https://www.googleapis.com/*` | Llamar a la API de PageSpeed Insights |

Ver [PRIVACY.md](../PRIVACY.md).

## Estructura

- `manifest.json`: manifiesto de la extensión
- `background.js`: service worker, ejecuta las auditorías
- `lib.js`: cliente PSI, resumen, generación del brief
- `popup.html` / `popup.js`: interfaz

Sin paso de compilación, sin dependencias.

## Licencia

[MIT](../LICENSE)
