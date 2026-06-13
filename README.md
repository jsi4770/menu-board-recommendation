# 🍽️ 오늘 뭐 먹지? — 메뉴 추천 룰렛

매 끼니 "뭐 먹지?"로 고민만 하다 결국 맨날 같은 걸 먹는 당신을 위한 메뉴 결정 웹앱.  
룰렛이 대신 골라드립니다.

🔗 **배포 주소**: [menu-board-recommendation.vercel.app](https://menu-board-recommendation-nnv1ramal-suin-cho-s-projects.vercel.app/)

---

## ✨ 주요 기능

| 기능 | 설명 |
|------|------|
| 🎲 **메뉴 룰렛** | "돌리기" 버튼을 누르면 두구두구 돌다가 후보 중 하나를 랜덤 선택 + 컨페티 효과 |
| 🍜 **메뉴 후보 관리** | 단골 메뉴를 추가/삭제, 메뉴별 가격 인라인 편집 |
| 💸 **식비 통계** | 이번 주 먹은 메뉴별 횟수 막대 차트 + 총 식비 합산 |
| 🎯 **주간 예산** | 목표 예산 설정 → 잔여 금액 & 상황별 안내 문구 표시 |
| 🌙 **다크모드** | 시스템 설정 자동 감지, 수동 토글, 새로고침해도 유지 |

---

## 🖥️ 화면 구성

### 메인 화면 (`/`)
- 상단: 앱 타이틀 + 통계 링크 + 다크모드 토글
- 중앙: 룰렛 결과 표시 영역 (선택 메뉴명 + 가격)
- 버튼: 🎲 돌리기 / 먹음으로 저장
- 하단: 내 메뉴 후보 칩 목록 + 추가 폼 (이름 + 가격)

### 통계 화면 (`/stats`)
- 이번 주 예산 카드 (설정 / 진행 바 / 잔여 금액 / 안내 문구)
- 이번 주 총 식비 카드
- 메뉴별 횟수 막대 차트 (1위 🏆 강조)

---

## 🗂️ 프로젝트 구조

```
src/
├── app/
│   ├── layout.tsx          # 루트 레이아웃 (다크모드 플래시 방지 스크립트)
│   ├── globals.css         # Tailwind v4 import + 다크모드 CSS 변수
│   ├── page.tsx            # 메인 화면 (룰렛 + 메뉴 후보 관리)
│   └── stats/
│       └── page.tsx        # 통계 화면 (예산 + 차트)
├── components/
│   ├── ThemeProvider.tsx   # 다크모드 Context (localStorage + 시스템 설정)
│   └── ThemeToggle.tsx     # 🌙 / ☀️ 토글 버튼
└── lib/
    ├── types.ts            # MenuCandidate, EatenEntry, MenuStat 타입
    └── storage.ts          # localStorage 읽기/쓰기 + 주간 통계 집계
```

---

## 💾 데이터 모델

```typescript
// localStorage 키: 'menu_candidates', 'menu_eaten_log', 'weekly_budget'

interface MenuCandidate {
  id: string;
  name: string;
  price?: number;       // 선택 입력
}

interface EatenEntry {
  menuId: string;
  menuName: string;
  price?: number;       // 저장 시점 가격 스냅샷
  timestamp: number;
}
```

주간 통계는 현재 주 월~일 범위의 `EatenEntry`를 집계합니다.

---

## 🛠️ 기술 스택

- **Next.js 16** (App Router, Webpack mode)
- **React 19** + **TypeScript**
- **Tailwind CSS v4** — `@import "tailwindcss"` 방식, config 파일 없음
- **canvas-confetti** — 룰렛 결과 시 동적 import
- **localStorage** — 백엔드/DB 없이 브라우저에만 저장

---

## 🚀 로컬 실행

```bash
git clone https://github.com/jsi4770/menu-board-recommendation.git
cd menu-board-recommendation
npm install
npm run dev       # http://localhost:3000
```

> **참고**: 경로에 한글이 포함된 경우 Turbopack 호환 이슈로 `--webpack` 플래그를 사용합니다.

---

## 📦 배포

Vercel에 바로 배포 가능합니다. 환경변수 설정 불필요.

```bash
vercel --prod
```
