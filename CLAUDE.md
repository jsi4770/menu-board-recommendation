# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**menuBoard** is a single-user web app that helps Korean college students stop agonizing over "what to eat?" by spinning a roulette to randomly pick from their saved menu candidates.

## Commands

```bash
npm run dev       # local dev server (http://localhost:3000)
npm run build     # production build
npm run start     # run production build locally
npm run lint      # ESLint
```

## Tech Stack

- **Next.js 16** with App Router, **React 19**, **TypeScript**
- **Tailwind CSS v4** (configured via CSS `@import "tailwindcss"`, no tailwind.config.js)
- **canvas-confetti** — confetti effect on roulette result
- **localStorage** only — no backend, no auth

## Architecture

```
src/
  lib/
    types.ts      ← MenuCandidate, EatenEntry interfaces
    storage.ts    ← All localStorage read/write; weekly stats aggregation
  app/
    layout.tsx    ← Root layout (Korean lang, minimal)
    globals.css   ← Tailwind v4 import + base styles
    page.tsx      ← Main screen ('use client')
    stats/
      page.tsx    ← Weekly statistics screen ('use client')
```

Both pages are client components (localStorage is browser-only). `canvas-confetti` is dynamically imported at fire time to avoid SSR issues.

## Data Model

```typescript
// localStorage keys: 'menu_candidates', 'menu_eaten_log'

MenuCandidate { id: string; name: string }
EatenEntry    { menuId: string; menuName: string; timestamp: number }
```

Weekly stats group `EatenEntry` records by the current Mon–Sun window.

## Core Features

1. **Candidates** — add/delete favorite menu names (chip list); persisted to localStorage; defaults: 김치찌개, 마라탕, 학식, 편의점, 국밥
2. **Roulette spin** — "돌리기" button cycles through candidate names fast then slows (2.2 s total), settles on random pick, fires confetti
3. **Eaten log + stats** — "먹음으로 저장" saves entry; `/stats` shows this-week per-menu count bar chart with witty warnings (≥3회 ⚠️, ≥5회 🔥)

## Deployment

Vercel-ready out of the box — `vercel --prod` from root, no env vars needed.

## PRD (original)

> 매 끼니 "뭐 먹지?"로 고민만 하다 결국 맨날 같은 걸 먹는 대학생을 위해, 먹을 메뉴를 랜덤으로 뽑아주는 1인용 웹앱을 만들어줘. 핵심 기능 3가지는 (1) 내 단골 메뉴 후보를 추가/삭제(예: 김치찌개·마라탕·학식·편의점), (2) "돌리기" 버튼을 누르면 룰렛이 잠깐 두구두구 돌다가 후보 중 하나를 랜덤으로 뽑아 크게 보여주기(결과가 뜨면 짧은 축하 효과), (3) 뽑힌 메뉴를 "먹음"으로 저장하고 이번 주에 뭘 몇 번 먹었는지 횟수를 보여주기. 메인 화면은 가운데 큰 결과 표시 + "돌리기" 버튼 1개 + 아래에 내 메뉴 후보 목록, 통계 화면은 이번 주 메뉴별 횟수 막대야. 로그인이나 서버 DB는 필요 없고 브라우저 localStorage에 저장해줘. 디자인은 미니멀하고 룰렛 결과가 잘 보이게, Next.js + TypeScript로 만들고 Vercel에 바로 배포할 수 있는 구조로 짜줘.
