# AST 암송

아델포스 AST(Adelpos Scripture Training, 2026-12-04 ~ 2027-03-12) 훈련생을 위한 성경 암송 PWA.
링크 하나로 열어 홈 화면에 설치하고, 오프라인에서 카드 뒤집기 + 자기 채점으로 외운다. 서버·로그인 없음.

> **AST 훈련생용 교재 본문**입니다. `src/data/programs/ast-2026.json`의 본문은 각 번역본 저작권자의 것이며
> (우리말성경 © 두란노서원 등, 앱의 '저작권 정보' 참고) 훈련 목적 밖으로 재배포하지 않습니다.

## 개발

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest
npm run build      # 타입 검사 + dist/ 생성
npm run preview    # 빌드 결과 확인 (서비스 워커·오프라인 포함)
```

날짜 확인용 오버라이드: 주소 끝에 `?today=2026-12-06` (예: `http://localhost:5173/?today=2026-12-12`).
새로고침 전까지 유지되고, 홈 화면 아래에 적용 중인 날짜가 표시된다.

## 배포 (GitHub Pages)

`main`(또는 `master`)에 push하면 `.github/workflows/deploy.yml`이 테스트 → 빌드 → 배포한다.
저장소 Settings → Pages → Source를 **GitHub Actions**로 한 번 설정해 두면 된다. `base`는 저장소 이름으로 자동 설정된다.

## 본문 데이터

설계는 `SPEC.md`, 작업 규칙은 `CLAUDE.md`. 본문은 앱 코드에서 가공하지 않는다.
개역개정·ESV 본문은 `scripts/`의 도구로 채운다 (SPEC 4장). 비어 있는 동안에는 "준비 중"으로 표시된다.
