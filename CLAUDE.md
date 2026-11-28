# AST 암송 앱 — Claude Code 작업 규칙

- 설계는 `SPEC.md`, 화면은 `design/*.dc.html`이 기준이다. 둘이 다르면 SPEC.md를 따르고 차이를 알려줄 것.
- `src/data/programs/ast-2026.json`의 본문(`texts`)은 절대 수정·가공하지 않는다. 검사는 한 글자도 틀리면 안 된다.
- 본문이 `null`인 번역본(개역개정, ESV)은 "준비 중" 처리. 임의로 성경 본문을 채우지 않는다 (저작권).
- 스택: Vite + React + TypeScript, vite-plugin-pwa, ts-fsrs, HashRouter, Vitest. UI 라이브러리 없이 CSS 변수.
- 테마는 A(고요한 성경책) 하나. 토큰은 SPEC.md 6장.
- `lib/` 로직에는 테스트를 먼저 작성하고, `npm test`와 `npm run build`가 통과해야 완료.
- 배포 대상: GitHub Pages (Actions). `base`는 저장소 이름에 맞춘다.
- 화면 문구는 한국어가 기본, 설정에서 영어(Eng)로 전환 가능 (`src/i18n.ts`의 `t('한국어', 'English')`). 압박 없이 따뜻한 톤.
