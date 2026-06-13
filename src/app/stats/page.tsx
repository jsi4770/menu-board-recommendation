'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { getWeeklyStats, getWeekRangeLabel, getBudget, saveBudget } from '@/lib/storage';
import type { MenuStat } from '@/lib/types';
import { ThemeToggle } from '@/components/ThemeToggle';

function wittyWarning(count: number): string {
  if (count >= 5) return ' 🔥 이거 중독 아님?';
  if (count >= 3) return ' ⚠️ 슬슬 다른 거 먹어봐';
  return '';
}

function fmtPrice(n: number) {
  return `₩${n.toLocaleString('ko-KR')}`;
}

function parsePrice(raw: string): number | undefined {
  const n = parseInt(raw.replace(/,/g, ''), 10);
  return !isNaN(n) && n > 0 ? n : undefined;
}

function budgetMessage(remaining: number, budget: number) {
  const ratio = remaining / budget;
  if (remaining < 0) return { text: '💸 예산 초과! 이번 주는 집밥 어때요?',  color: 'text-red-500'    };
  if (ratio > 0.7)   return { text: '✨ 절약왕 등극 중! 이 기세로 가자',      color: 'text-green-600 dark:text-green-400' };
  if (ratio > 0.4)   return { text: '👍 적당히 잘 쓰고 있어요',              color: 'text-blue-500'   };
  if (ratio > 0.1)   return { text: '⚠️ 슬슬 아껴먹을 때가 됐어요',          color: 'text-yellow-600 dark:text-yellow-400' };
  return              { text: '🔴 예산이 거의 다 떨어졌어요!',                color: 'text-red-500'    };
}

export default function StatsPage() {
  const [stats, setStats]         = useState<Record<string, MenuStat>>({});
  const [weekLabel, setWeekLabel] = useState('');
  const [budget, setBudgetState]  = useState<number | undefined>(undefined);
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput]     = useState('');
  const budgetRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStats(getWeeklyStats());
    setWeekLabel(getWeekRangeLabel());
    setBudgetState(getBudget());
  }, []);

  useEffect(() => {
    if (editingBudget) setTimeout(() => budgetRef.current?.focus(), 30);
  }, [editingBudget]);

  const startEdit = () => { setBudgetInput(budget ? String(budget) : ''); setEditingBudget(true); };
  const confirmBudget = () => {
    const value = parsePrice(budgetInput);
    saveBudget(value); setBudgetState(value); setEditingBudget(false);
  };
  const clearBudget = () => { saveBudget(undefined); setBudgetState(undefined); setEditingBudget(false); };

  const entries    = Object.entries(stats).sort((a, b) => b[1].count - a[1].count);
  const maxCount   = entries[0]?.[1].count ?? 1;
  const totalSpent = entries.reduce((s, [, st]) => s + st.totalSpent, 0);
  const anyPrice   = entries.some(([, st]) => st.hasPriceData);

  const remaining  = budget !== undefined ? budget - totalSpent : undefined;
  const usedPct    = budget && budget > 0 ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0;
  const budgetMsg  = budget !== undefined && anyPrice ? budgetMessage(remaining!, budget) : null;
  const barColor   = remaining !== undefined && remaining < 0
    ? 'bg-red-400' : usedPct > 60 ? 'bg-yellow-400' : 'bg-orange-400';

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col max-w-md mx-auto px-4 py-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-orange-500 font-semibold text-sm hover:text-orange-600">
            ← 돌아가기
          </Link>
          <h1 className="text-2xl font-black text-gray-900 dark:text-gray-50">이번 주 통계</h1>
        </div>
        <ThemeToggle />
      </header>
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-5 ml-[calc(3.5rem)]">{weekLabel}</p>

      {/* ── Budget Card ── */}
      <div className="rounded-2xl border px-5 py-4 mb-4
        border-gray-100 bg-gray-50
        dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-bold uppercase tracking-wider
            text-gray-500 dark:text-gray-400">이번 주 예산</p>

          {editingBudget ? (
            <div className="flex items-center gap-1.5">
              <span className="text-gray-400 text-sm">₩</span>
              <input
                ref={budgetRef}
                type="number"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') confirmBudget();
                  if (e.key === 'Escape') setEditingBudget(false);
                }}
                placeholder="목표 금액"
                min={0}
                className="w-28 text-sm rounded-lg px-2 py-1 outline-none
                  bg-white border border-gray-200 focus:border-orange-400
                  dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100
                  [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none
                  [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button onClick={confirmBudget} className="text-green-500 hover:text-green-600 font-bold text-sm">✓</button>
              {budget && (
                <button onClick={clearBudget} className="text-xs text-gray-400 hover:text-red-400">삭제</button>
              )}
              <button onClick={() => setEditingBudget(false)} className="text-gray-400 text-xs">✕</button>
            </div>
          ) : (
            <button onClick={startEdit}
              className="flex items-center gap-1 text-sm font-bold
                text-gray-700 dark:text-gray-300
                hover:text-orange-500 transition-colors">
              {budget ? fmtPrice(budget) : '설정하기'}
              <span className="text-gray-400 text-xs ml-0.5">✏️</span>
            </button>
          )}
        </div>

        {budget !== undefined && anyPrice && (
          <>
            <div className="w-full h-2 rounded-full overflow-hidden my-3
              bg-gray-200 dark:bg-gray-700">
              <div className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                style={{ width: `${usedPct}%` }} />
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-0.5">사용</p>
                <p className="text-lg font-black text-gray-800 dark:text-gray-200">{fmtPrice(totalSpent)}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-0.5">
                  {remaining! >= 0 ? '남은 예산' : '초과 금액'}
                </p>
                <p className={`text-lg font-black ${remaining! >= 0 ? 'text-orange-500' : 'text-red-500'}`}>
                  {remaining! >= 0 ? fmtPrice(remaining!) : `+${fmtPrice(-remaining!)}`}
                </p>
              </div>
            </div>
            {budgetMsg && (
              <p className={`text-sm font-semibold mt-3 ${budgetMsg.color}`}>{budgetMsg.text}</p>
            )}
          </>
        )}

        {budget !== undefined && !anyPrice && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            메뉴에 가격을 설정하고 저장하면 잔여 예산을 계산해드려요.
          </p>
        )}
        {budget === undefined && !editingBudget && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            주간 식비 목표를 설정하면 잔여 예산과 안내 문구를 보여드려요.
          </p>
        )}
      </div>

      {/* ── Total Spend Card ── */}
      {anyPrice && (
        <div className="rounded-2xl px-5 py-4 mb-6 flex items-center justify-between
          bg-orange-50 border border-orange-100
          dark:bg-orange-950/20 dark:border-orange-900/30">
          <div>
            <p className="text-xs text-orange-400 font-semibold mb-0.5">이번 주 총 식비</p>
            <p className="text-3xl font-black text-orange-600 dark:text-orange-400">{fmtPrice(totalSpent)}</p>
          </div>
          <span className="text-4xl">💸</span>
        </div>
      )}

      {/* ── Menu List ── */}
      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
          <p className="text-5xl mb-4">📭</p>
          <p className="font-medium text-gray-500 dark:text-gray-400">아직 기록이 없어요.</p>
          <p className="text-sm mt-1 text-gray-400 dark:text-gray-500">메인 화면에서 먹은 메뉴를 저장해보세요!</p>
          <Link href="/"
            className="mt-6 px-6 py-3 bg-orange-500 text-white rounded-2xl font-semibold text-sm hover:bg-orange-600">
            🎲 돌리러 가기
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {entries.map(([name, stat], i) => {
            const barPct = Math.max(8, Math.round((stat.count / maxCount) * 100));
            const isTop  = i === 0;
            return (
              <div key={name}>
                <div className="flex justify-between items-baseline mb-1.5">
                  <span className={`text-sm font-bold ${isTop ? 'text-orange-600 dark:text-orange-400' : 'text-gray-800 dark:text-gray-200'}`}>
                    {isTop && '🏆 '}{name}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {stat.count}번{wittyWarning(stat.count)}
                    </span>
                    {stat.hasPriceData && (
                      <span className="text-sm font-semibold text-orange-500">{fmtPrice(stat.totalSpent)}</span>
                    )}
                  </div>
                </div>
                <div className="w-full h-9 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${isTop ? 'bg-orange-500' : 'bg-orange-300'}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="text-xs text-center text-gray-300 dark:text-gray-600 pt-4">
            총 {entries.reduce((s, [, st]) => s + st.count, 0)}끼 기록됨
          </p>
        </div>
      )}
    </div>
  );
}
