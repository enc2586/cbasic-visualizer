# DAOL Visualizer

C언어 수업용 실행 흐름 시각화 웹앱입니다. 각 C 코드 예제를 하나의 프로젝트로 만들고, 문제 접근 페이지와 디버거형 실행 페이지를 제공합니다.

## Stack

- React
- Bun
- TanStack Router
- Tailwind CSS v4
- Pretendard
- D2Coding

## Commands

```bash
bun install
bun run dev
bun run build
bun run lint
```

## Routes

- `/`: 프로젝트 목록
- `/proj/$slug/approach`: 문제 접근 시각화
- `/proj/$slug`: 실행 디버거 시각화

## Cloudflare Pages

이 폴더(`visualize-code`)를 Git repository root로 사용합니다.

권장 설정:

- Framework preset: `React (Vite)`
- Build command: `bun run build`
- Build output directory: `dist`
- Environment variable: `BUN_VERSION=1.3.14` 권장

TanStack Router를 사용하는 SPA이므로 `public/_redirects`로 모든 직접 URL 접근을 `index.html`에 fallback합니다.
