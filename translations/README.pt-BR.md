[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Português (Brasil)** · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Extensão do Chrome (Manifest V3). Executa uma auditoria do Google PageSpeed Insights na página atual e a transforma em um plano de correções `CLAUDE.md` para o Claude Code. O modo site completo audita até 10 páginas principais (mobile + desktop, mediana de 3 execuções) e gera um brief combinado.

## Instalação (sem empacotar)

1. Clone este repositório.
2. Abra `chrome://extensions` e ative **Developer mode**.
3. Clique em **Load unpacked** e selecione a pasta do repositório.

## Uso

1. Abra qualquer página http/https e clique no ícone do SpeedBrief.
2. Escolha mobile ou desktop e clique em analisar.
3. Copie o brief `CLAUDE.md` gerado para o seu projeto.

## Chave da API do PageSpeed (opcional)

Sem chave, o Google limita as requisições rapidamente. Crie uma chave gratuita no Google Cloud Console (ative "PageSpeed Insights API") e cole no popup. Ela fica armazenada apenas em `chrome.storage.local` no seu navegador.

## Permissões

| Permissão | Motivo |
|---|---|
| `activeTab`, `scripting` | Ler a URL da aba atual e detectar a stack do site |
| `storage` | Salvar resultados, estratégia e sua chave de API localmente |
| `https://www.googleapis.com/*` | Chamar a API do PageSpeed Insights |

Veja [PRIVACY.md](../PRIVACY.md).

## Estrutura

- `manifest.json`: manifesto da extensão
- `background.js`: service worker, executa as auditorias
- `lib.js`: cliente PSI, resumo, geração do brief
- `popup.html` / `popup.js`: interface

Sem etapa de build, sem dependências.

## Licença

[MIT](../LICENSE)
