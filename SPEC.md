# AST 암송 앱 — 설계 문서 (Claude Code 전달용)

> 폴더 구성: `SPEC.md`(이 문서) · `CLAUDE.md`(작업 규칙) · `src/data/programs/ast-2026.json`(본문 데이터) · `design/*.dc.html`(화면 시안 8개) · `scripts/`(본문 채우기 도구) · `source/`(원본 문서)

## 0. 한 줄 요약
아델포스 AST(2026-12-04 ~ 2027-03-12) 훈련생 10~30명이 **링크 하나로 열어 홈 화면에 설치**하고, 매주 정해진 본문을 **카드 뒤집기 + 자기 채점**으로 외우는 오프라인 PWA. 서버·로그인 없음.

## 1. 목표와 범위

### 성공 기준
- 12/4(금) 1주차 시작 전에 링크 공유 가능
- 훈련생이 앱을 열면 **오늘 무엇을 외울지** 3초 안에 알 수 있음
- 지난 주차 본문도 잊지 않도록 자동 복습 (3/13 파이널은 전 범위 빈칸 시험)

### MVP에 포함
1. 주차 자동 인식 (오늘 날짜 → 현재 주차, 점검일까지 D-day)
2. 카드 학습: 앞면(장절 + 힌트) ↔ 뒷면(본문), 탭으로 뒤집기
3. 자기 채점 2버튼: `다시` / `완벽` → 간격 반복으로 다음 복습일 결정
4. 오늘의 학습 = 이번 주 새 카드 + 복습 예정 카드
5. 전체 로드맵 화면 (14주 목록, 주차별 진도율)
6. 번역본 선택: 우리말성경 / 개역개정 / ESV (첫 방문 시 선택, AST 신청서에서 고른 번역본과 같게)
7. 설정: 글자 크기, 힌트 단계, 화면 언어(한국어/Eng), 번역본 변경, 진도 내보내기/가져오기
8. PWA: 설치 가능, 완전 오프라인 동작

### MVP에서 제외 (v2 후보)
- 로그인, 그룹 진도 공유, 서버
- 타이핑 채점, 음성 인식, 빈칸 모의고사
- 푸시 알림

## 2. 사용자 흐름

```
링크 열기 → (첫 방문) 환영 화면: 시편 1:1-2
        → 번역본 선택: "AST 신청서에서 고른 번역본을 선택하세요" [우리말성경] [개역개정] [ESV]
        → "홈 화면에 추가" 안내
        → 홈: [이번 주 N주차 · 이사야 53:1-7 · 점검 12/11(금) D-5]
              [오늘 학습 시작 (새 카드 3 · 복습 5)]
              [이번 주 진도 ███░░ 4/7]
        → 학습: 카드 탭 → 뒤집기 → 다시/완벽 → 다음 카드
        → 완료: "오늘 분량 끝! 내일 복습 6장" + 이번 주 전체 본문 이어 읽기 버튼
```

### 화면 목록
| 경로 | 화면 | 핵심 요소 |
|---|---|---|
| `/` | 홈 | 현재 주차 카드, D-day, 오늘 학습 버튼, 이번 주 진도 |
| `/study` | 학습 | 카드 뒤집기, 2버튼, 남은 장수 |
| `/week/:n` | 주차 상세 | 그 주 본문 전체(이어 읽기), 카드별 상태 |
| `/roadmap` | 로드맵 | 14주 + 파이널, 지난/현재/다음 주 구분 |
| `/settings` | 설정 | 글자 크기, 힌트 단계, 언어, 번역본, 내보내기/가져오기, 진도 초기화, 저작권 정보 |
| `/copyright` | 저작권 | 번역본별 저작권 표시 (ESV는 필수, esv.org 링크 포함) |

하단 탭: 홈 · 로드맵 · 설정. 학습 화면에서는 탭을 숨긴다.

## 3. 학습 로직

### 카드 단위
- `ast-2026.json`의 `cards[]` 한 개 = 카드 한 장 (총 101장). **카드 id는 번역본과 무관하게 같다** → 번역본을 바꿔도 진도가 유지된다
- 장별 본문과 주기도문은 절 단위, 주제별 구절은 참조 단위, 십계명은 계명 단위(서문 + 10계명, 각 카드에 절 범위), 사도신경은 고백 문단 단위(3장)
- 표시 본문 = `card.texts[선택한 번역본]`. 값이 `null`이면 카드에 "이 번역본 본문 준비 중"을 띄우고 우리말성경 본문을 회색으로 보여준다

### 카드 앞면 힌트 단계 (설정에서 선택, 기본: 초성)
1. `초성`: 각 어절의 초성만 표시 — `그러나 사실은` → `ㄱㄹㄴ ㅅㅅㅇ`. **ESV는 각 단어의 첫 글자** — `Surely he has borne` → `S h h b`
2. `첫 어절`: 첫 어절만 보이고 나머지는 `○○`
3. `장절만`: 참조만 표시 (검사 직전 수준)

초성 변환: 한글 음절(U+AC00~U+D7A3)이면 `(code - 0xAC00) / 588`로 초성 인덱스를 구한다. 문장부호와 숫자는 그대로 둔다.

### 간격 반복
- 라이브러리: `ts-fsrs`
- 버튼 매핑: `다시` → Again, `완벽` → Good (버튼 아래 설명 문구 없음)
- `다시`를 누른 카드는 같은 세션 끝에 한 번 더 나온다
- 카드 상태는 `cardId → FSRS Card` 맵으로 저장

### 오늘의 학습 구성
1. **이번 주 새 카드:** 현재 주차 카드 중 아직 안 본 것. 하루 최대 `ceil(이번 주 카드 수 / 5)`장. 금요일 점검 전까지 다 보도록 분배
2. **복습 카드:** `due <= 오늘`인 모든 카드 (지난 주차 포함)
3. 순서: 복습 먼저, 그다음 새 카드
4. 점검 전날과 당일: 이번 주 카드 전체를 복습에 강제로 포함

### 주차 판정
- 오늘 날짜가 `weeks[i].start ~ end` 안이면 그 주차. 시간대는 America/Los_Angeles 기준
- 시작 전(~12/3): "D-n 후 시작" + 1주차 미리 보기 허용
- 종료 후(3/13~): 파이널 모드 — 전체 101장 복습만
- 토요일 점검일은 다음 주차 첫날과 겹친다(예: 12/12는 1주차 점검일이자 2주차 시작일). 이날은 다음 주차를 보여주되, 홈 상단에 "오늘 1주차 점검 (토 8pm Zoom)" 배너를 함께 띄운다
- 앞 주차를 미리 공부하는 것은 허용 (로드맵에서 진입)

## 4. 데이터

### `ast-2026.json` (함께 전달)
```jsonc
{
  "program": { "id", "title", "start", "end",
               "translations": [{ "id": "woorimal|krv|esv", "label", "copyright" }],
               "checkRule", "finalExam": { "date", "format", "pass", "retakePass" }, "themeVerse" },
  "weeks": [{ "week": 1, "start": "2026-12-04", "end": "2026-12-11",
              "checkDates": ["2026-12-11","2026-12-12"], "title": "이사야 53장",
              "range": "53:1-7", "verseCount": 7, "cardIds": ["isa53-1", "..."] }],
  "cards": [{ "id": "isa53-5", "ref": "이사야 53:5", "week": 1, "group": "이사야 53장",
              "esvQuery": "Isaiah 53:5",                       // 사도신경은 null
              "texts": { "woorimal": "...", "krv": null, "esv": null } }]
}
```
- 본문은 공식 자료를 그대로 옮긴다. **앱 코드에서 본문을 가공하지 말 것.** 띄어쓰기와 문장부호까지 검사 기준이다.
- 현재 상태: 우리말성경 101장, 개역개정 101장, ESV 98장 채움 (ESV 사도신경 3장만 비어 있음)

### 본문 채우는 스크립트 (`scripts/`)
| 스크립트 | 용도 |
|---|---|
| `build_data.py source/AST-우리말성경-원문.md src/data/programs/ast-2026.json` | 우리말성경 원본 문서로 JSON 생성 (**기존 krv/esv 본문을 덮어쓰므로 재생성 후 아래 두 단계를 다시 실행**) |
| `fetch_esv.py ast-2026.json` | `ESV_API_KEY` 환경변수로 Crossway ESV API에서 성경 본문 98장을 받아 채움 |
| `fill_texts.py template <tr> ast-2026.json > x.txt` | 붙여넣기 양식 생성 (개역개정 전체, ESV 사도신경용) |
| `fill_texts.py apply <tr> ast-2026.json x.txt` | 양식 내용을 JSON에 반영하고 빈 카드 목록 출력 |

### 번역본별 주의
- **ESV:** API 이용 조건(비상업용, 저장 500절 이하이면서 한 권의 절반 미만)을 지킨다. 모든 카드 하단에 `ESV` 표시를 하고 `/copyright`에 Crossway 저작권 문구와 www.esv.org 링크를 둔다. 마 6:13의 송영("For yours is the kingdom…")은 ESV 본문에 없고 각주로만 있으므로, AST가 ESV 암송에 송영을 포함하는지 확인 후 `fill_texts.py`로 수정한다.
- **개역개정:** 저작권은 대한성서공회에 있다. AST 공식 개역개정 자료를 붙여넣는다. 공개 범위가 넓어지면 대한성서공회에 사용 허락을 문의한다.
- **사도신경:** 번역본마다 교회가 쓰는 버전이 다르다(새번역 사도신경 / 영문). AST 공식 자료의 문구로 채운다.

### 로컬 저장 (localStorage, 키 접두사 `ast:`)
| 키 | 내용 |
|---|---|
| `ast:v1:cards` | `{ [cardId]: FSRSCard }` |
| `ast:v1:log` | 최근 학습 기록 `[{cardId, rating, at}]` (최근 2,000개만) |
| `ast:v1:settings` | `{ fontScale, hintLevel, translation, lang }` (`lang`: `ko` 기본 / `en`) |
| `ast:v1:onboarded` | boolean |

- 모든 읽기와 쓰기는 `try/catch`로 감싼다 (사파리 비공개 모드 대비).
- **내보내기/가져오기:** 위 키 전체를 JSON 파일로 저장하고 불러온다 (폰을 바꿀 때 사용).

## 5. 기술 스택
- Vite + React + TypeScript
- `vite-plugin-pwa` (Workbox `generateSW`, 전체 precache, `registerType: 'autoUpdate'`)
- `ts-fsrs`
- 라우팅: `react-router` (HashRouter. GitHub Pages 새로고침 404 방지)
- 스타일: CSS 변수 기반 테마 (아래), 별도 UI 라이브러리 없음
- 배포: GitHub Pages + GitHub Actions. `vite.config`의 `base`를 저장소 이름에 맞출 것

### 공개 범위
- 링크만 알면 누구나 접근 가능 (로그인 없음)
- 검색엔진 노출 차단: `<meta name="robots" content="noindex, nofollow">` + `robots.txt`에 `Disallow: /`
- 저장소는 public이어도 되지만, 본문 저작권(우리말성경, 두란노)을 고려해 README에 "AST 훈련생용 교재 본문"이라고 명시한다

## 6. UI 가이드

### 공통 원칙
- 한 화면에 할 일 하나. 홈의 주 버튼은 `오늘 학습 시작` 하나뿐
- 본문은 크게: 기본 18px, 설정에서 0.9~1.4배
- 카드 뒤집기: 3D flip 애니메이션 300ms. `prefers-reduced-motion`이면 페이드로 대체
- 터치 영역 최소 44px, 2버튼은 화면 하단 엄지 영역에 고정
- 다크 모드 지원 (아래 dark 토큰)
- 카피 톤: 압박 없이 따뜻하게. 연속 기록은 표시하되 끊겨도 꾸짖지 않음 ("오늘 다시 시작해요")

### 테마: A 고요한 성경책 (확정)
| 토큰 | 라이트 | 다크 |
|---|---|---|
| `--bg` | `#F6F0E3` | `#1C1813` |
| `--card` | `#FFFCF5` | `#26211A` |
| `--card-border` | `#D9C9A3` | `#4A3F2C` |
| `--text` | `#3B2F1E` | `#EFE6D3` |
| `--muted` | `#8A7550` | `#A8957A` |
| `--accent` | `#B08A3E` | `#D2AE62` |
| `--accent-soft` | `#EFE4CF` | `#3A3122` |
| `--on-accent` | `#FFFCF5` | `#1C1813` |

- 본문(말씀): 한국어는 Nanum Myeongjo, ESV는 EB Garamond 같은 serif. UI 라벨은 Pretendard
- 모서리 14px, 테두리 0.5px, 그림자 없음
- 장절 표기(`53:5`)는 accent 색, 자간을 조금 넓게
- 진도 바: 3px 높이, accent 색
- 2버튼: `다시`는 accent-soft 배경, `완벽`은 accent 배경
- 글꼴은 로컬 번들로 넣어 오프라인에서도 보이게 한다

### 화면 시안 (`design/`)
`design/` 폴더의 `.dc.html` 8개가 확정된 화면 시안이다 (Main=환영, Translation=번역본 선택, Home, Study, Done, Roadmap, Week, Settings). 레이아웃, 문구, 색, 간격은 이 파일들을 기준으로 React 컴포넌트로 옮긴다. 파일 안의 `<x-dc>`, `<sc-for>`, `<sc-if>`, `{{...}}`는 디자인 툴 문법이니 구조와 스타일만 참고한다.

### 참고 앱 (벤치마크)
- Remember Me (오픈소스, MIT): 복습 스케줄, 컬렉션 구조
- Verses: 카드별 기억 상태 표시
- Lectio / Ingrain: 압박 없는 톤, 한 화면 한 동작
- 네비게이토 60구절: 주간 암송표 구조

## 7. 프로젝트 구조 (제안)
```
src/
  data/programs/ast-2026.json
  lib/
    schedule.ts     # 오늘 → 주차, D-day, 점검일
    hint.ts         # 초성, 첫 어절 변환
    srs.ts          # ts-fsrs 래퍼, 오늘의 큐 생성
    storage.ts      # localStorage + export/import
  screens/ Home.tsx Study.tsx Week.tsx Roadmap.tsx Settings.tsx
  components/ FlipCard.tsx RatingBar.tsx WeekBadge.tsx ProgressBar.tsx
  styles/theme.css
scripts/build_data.py
public/ manifest icons robots.txt
```

## 8. 테스트 (Vitest)
- `hint.ts`: 초성 변환 (`"그러나 사실은" → "ㄱㄹㄴ ㅅㅅㅇ"`), 문장부호 보존
- `schedule.ts`: 2026-12-03 → 시작 전, 12-04 → 1주차, 12-12 → 2주차, 2027-03-13 → 파이널
- `srs.ts`: `다시` 카드 세션 내 재등장, 점검 전날 이번 주 카드 전체 포함
- `hint.ts`: ESV 첫 글자 변환 (`"Surely he has borne" → "S h h b"`)
- 데이터 검증: 카드 101장, 모든 `weeks[].cardIds`가 실제 카드를 가리킴, 우리말성경 본문은 빈 칸 없음
- 번역본을 바꿔도 FSRS 진도가 그대로 유지됨

## 9. 완료 체크리스트
- [ ] 아이폰 사파리와 안드로이드 크롬에서 "홈 화면에 추가" 후 비행기 모드로 학습 가능
- [ ] 오늘 날짜를 바꿔도(개발용 `?today=2027-01-10`) 주차와 D-day가 맞게 바뀜
- [ ] 카드 101장의 본문이 각 번역본 공식 자료와 한 글자도 다르지 않음
- [ ] ESV 선택 시 카드에 ESV 표시, 저작권 페이지와 esv.org 링크 확인
- [ ] 진도 내보내기 → 다른 기기에서 가져오기 성공
- [ ] 라이트와 다크 모드에서 글자가 잘 보임
- [ ] Lighthouse PWA 항목 통과
- [ ] GitHub Pages URL을 소그룹에 공유
