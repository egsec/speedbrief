[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · **한국어** · [简体中文](README.zh-CN.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Chrome 확장 프로그램(Manifest V3). 현재 페이지에서 Google PageSpeed Insights 감사를 실행하고, 결과를 Claude Code용 `CLAUDE.md` 수정 계획으로 변환합니다. 전체 사이트 모드는 주요 페이지를 최대 10개(모바일 + 데스크톱, 3회 실행의 중앙값) 감사하고 하나의 통합 브리프를 만듭니다.

## 설치(압축 해제된 확장 프로그램)

1. 이 저장소를 클론합니다.
2. `chrome://extensions`를 열고 **Developer mode**를 켭니다.
3. **Load unpacked**를 클릭하고 저장소 폴더를 선택합니다.

## 사용법

1. http/https 페이지를 열고 SpeedBrief 아이콘을 클릭합니다.
2. 모바일 또는 데스크톱을 선택하고 분석을 클릭합니다.
3. 생성된 `CLAUDE.md` 브리프를 프로젝트에 복사합니다.

## PageSpeed API 키(선택 사항)

키가 없으면 Google이 요청을 빠르게 제한합니다. Google Cloud Console에서 무료 키를 만들고("PageSpeed Insights API" 활성화) 팝업에 붙여넣으세요. 키는 브라우저의 `chrome.storage.local`에만 저장됩니다.

## 권한

| 권한 | 이유 |
|---|---|
| `activeTab`, `scripting` | 현재 탭의 URL을 읽고 사이트 스택을 감지 |
| `storage` | 결과, 전략, API 키를 로컬에 저장 |
| `https://www.googleapis.com/*` | PageSpeed Insights API 호출 |

참고: [PRIVACY.md](../PRIVACY.md).

## 구조

- `manifest.json`: 확장 프로그램 매니페스트
- `background.js`: service worker, 감사 실행
- `lib.js`: PSI 클라이언트, 요약, 브리프 생성
- `popup.html` / `popup.js`: UI

빌드 단계 없음, 의존성 없음.

## 라이선스

[MIT](../LICENSE)
