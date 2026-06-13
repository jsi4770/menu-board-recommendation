import type { MenuCandidate, EatenEntry, MenuStat } from './types';

const CANDIDATES_KEY = 'menu_candidates';
const EATEN_KEY = 'menu_eaten_log';

const DEFAULT_CANDIDATES: MenuCandidate[] = [
  { id: '1', name: '김치찌개' },
  { id: '2', name: '마라탕' },
  { id: '3', name: '학식' },
  { id: '4', name: '편의점' },
  { id: '5', name: '국밥' },
];

export function loadCandidates(): MenuCandidate[] {
  try {
    const raw = localStorage.getItem(CANDIDATES_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_CANDIDATES;
  } catch {
    return DEFAULT_CANDIDATES;
  }
}

export function saveCandidates(candidates: MenuCandidate[]): void {
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));
}

export function loadEatenLog(): EatenEntry[] {
  try {
    const raw = localStorage.getItem(EATEN_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addEatenEntry(entry: EatenEntry): void {
  const log = loadEatenLog();
  log.push(entry);
  localStorage.setItem(EATEN_KEY, JSON.stringify(log));
}

function getWeekBounds(now: Date): { start: number; end: number } {
  const d = new Date(now);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  d.setHours(0, 0, 0, 0);
  const start = d.getTime();
  return { start, end: start + 7 * 24 * 60 * 60 * 1000 };
}

export function getWeeklyStats(): Record<string, MenuStat> {
  const { start, end } = getWeekBounds(new Date());
  const stats: Record<string, MenuStat> = {};
  for (const entry of loadEatenLog()) {
    if (entry.timestamp >= start && entry.timestamp < end) {
      if (!stats[entry.menuName]) {
        stats[entry.menuName] = { count: 0, totalSpent: 0, hasPriceData: false };
      }
      stats[entry.menuName].count++;
      if (entry.price) {
        stats[entry.menuName].totalSpent += entry.price;
        stats[entry.menuName].hasPriceData = true;
      }
    }
  }
  return stats;
}

const BUDGET_KEY = 'weekly_budget';

export function getBudget(): number | undefined {
  try {
    const raw = localStorage.getItem(BUDGET_KEY);
    if (!raw) return undefined;
    const n = parseInt(raw, 10);
    return isNaN(n) ? undefined : n;
  } catch {
    return undefined;
  }
}

export function saveBudget(amount: number | undefined): void {
  if (amount === undefined) {
    localStorage.removeItem(BUDGET_KEY);
  } else {
    localStorage.setItem(BUDGET_KEY, String(amount));
  }
}

export function getWeekRangeLabel(): string {
  const now = new Date();
  const { start } = getWeekBounds(now);
  const monday = new Date(start);
  const sunday = new Date(start + 6 * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
  return `${fmt(monday)} (월) ~ ${fmt(sunday)} (일)`;
}
