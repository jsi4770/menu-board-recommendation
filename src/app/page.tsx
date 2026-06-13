'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import type { MenuCandidate } from '@/lib/types';
import { loadCandidates, saveCandidates, addEatenEntry } from '@/lib/storage';
import { ThemeToggle } from '@/components/ThemeToggle';

function fmtPrice(price: number) {
  return `₩${price.toLocaleString('ko-KR')}`;
}

function parsePrice(raw: string): number | undefined {
  const n = parseInt(raw.replace(/,/g, ''), 10);
  return !isNaN(n) && n > 0 ? n : undefined;
}

export default function Home() {
  const [candidates, setCandidates] = useState<MenuCandidate[]>([]);
  const [displayName, setDisplayName] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<MenuCandidate | null>(null);
  const [saved, setSaved] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState('');
  const priceEditRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setCandidates(loadCandidates()); }, []);
  useEffect(() => {
    if (editingId) setTimeout(() => priceEditRef.current?.focus(), 30);
  }, [editingId]);

  const fireConfetti = useCallback(async () => {
    const { default: confetti } = await import('canvas-confetti');
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.45 } });
  }, []);

  const spin = useCallback(() => {
    if (spinning || candidates.length === 0) return;
    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    setResult(null); setSaved(false); setEditingId(null); setSpinning(true);

    const startTime = Date.now();
    const totalMs = 2200;
    let idx = 0;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= totalMs) {
        setDisplayName(selected.name); setSpinning(false);
        setResult(selected); fireConfetti(); return;
      }
      idx = (idx + 1) % candidates.length;
      setDisplayName(candidates[idx].name);
      const delay = elapsed < 800 ? 55 : elapsed < 1400 ? 100 : elapsed < 1800 ? 200 : 360;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 55);
  }, [spinning, candidates, fireConfetti]);

  const saveEaten = () => {
    if (!result || saved) return;
    addEatenEntry({ menuId: result.id, menuName: result.name, price: result.price, timestamp: Date.now() });
    setSaved(true);
  };

  const addCandidate = () => {
    const name = newName.trim();
    if (!name || candidates.some((c) => c.name === name)) return;
    const updated = [...candidates, { id: Date.now().toString(), name, price: parsePrice(newPrice) }];
    setCandidates(updated); saveCandidates(updated);
    setNewName(''); setNewPrice('');
    nameInputRef.current?.focus();
  };

  const removeCandidate = (id: string) => {
    const updated = candidates.filter((c) => c.id !== id);
    setCandidates(updated); saveCandidates(updated);
    if (result?.id === id) { setResult(null); setDisplayName(''); }
    if (editingId === id) setEditingId(null);
  };

  const startEditPrice = (c: MenuCandidate) => {
    setEditingId(c.id);
    setEditingPrice(c.price ? String(c.price) : '');
  };

  const confirmEditPrice = (id: string) => {
    const price = parsePrice(editingPrice);
    const updated = candidates.map((c) => c.id === id ? { ...c, price } : c);
    setCandidates(updated); saveCandidates(updated);
    if (result?.id === id) setResult(updated.find((c) => c.id === id) ?? result);
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col max-w-md mx-auto px-4 py-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-gray-900 dark:text-gray-50">🍽️ 오늘 뭐 먹지?</h1>
        <div className="flex items-center gap-2">
          <Link href="/stats" className="text-sm text-orange-500 font-semibold hover:text-orange-600">
            이번 주 통계 →
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Result Display */}
      <div
        className="flex items-center justify-center rounded-3xl border-2 border-dashed
          border-orange-200 dark:border-orange-900/50
          bg-orange-50 dark:bg-orange-950/20
          mb-5 select-none"
        style={{ minHeight: 200 }}
      >
        {spinning ? (
          <p className="text-4xl font-black text-orange-400">{displayName}</p>
        ) : result ? (
          <div className="text-center">
            <p className="text-6xl font-black text-orange-600 dark:text-orange-400 mb-1">{result.name}</p>
            {result.price && (
              <p className="text-lg font-bold text-orange-500 mb-1">{fmtPrice(result.price)}</p>
            )}
            <p className="text-sm text-orange-400 dark:text-orange-500">오늘은 이걸로 결정!</p>
          </div>
        ) : (
          <p className="text-gray-400 dark:text-gray-500 text-lg">🎰 돌리면 나옵니다</p>
        )}
      </div>

      {/* Spin Button */}
      <button
        onClick={spin}
        disabled={spinning || candidates.length === 0}
        className="w-full py-4 rounded-2xl bg-orange-500 text-white text-xl font-black shadow-md
          active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed
          hover:bg-orange-600 mb-3"
      >
        {spinning ? '두구두구...' : '🎲 돌리기'}
      </button>

      {/* Save Eaten Button */}
      <div className="mb-8" style={{ minHeight: 52 }}>
        {result && !spinning && (
          <button
            onClick={saveEaten}
            disabled={saved}
            className={`w-full py-3 rounded-2xl text-base font-semibold transition-colors ${
              saved
                ? 'bg-green-100 text-green-700 cursor-default dark:bg-green-900/30 dark:text-green-400'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            {saved ? '✅ 먹음으로 저장됨!' : '먹음으로 저장'}
          </button>
        )}
      </div>

      {/* Candidates Section */}
      <div>
        <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">
          내 메뉴 후보
        </p>

        <div className="flex flex-wrap gap-2 mb-4 min-h-[40px]">
          {candidates.map((c) =>
            editingId === c.id ? (
              <span
                key={c.id}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm
                  bg-orange-50 border border-orange-300
                  dark:bg-orange-950/20 dark:border-orange-800/60"
              >
                <span className="font-semibold text-orange-600 dark:text-orange-400 mr-0.5">{c.name}</span>
                <span className="text-gray-400 text-xs">₩</span>
                <input
                  ref={priceEditRef}
                  type="number"
                  value={editingPrice}
                  onChange={(e) => setEditingPrice(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') confirmEditPrice(c.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  placeholder="0"
                  min={0}
                  className="w-20 bg-transparent outline-none text-sm text-gray-700 dark:text-gray-300
                    [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button onClick={() => confirmEditPrice(c.id)}
                  className="text-green-500 hover:text-green-600 font-bold text-sm leading-none" aria-label="저장">✓</button>
                <button onClick={() => setEditingId(null)}
                  className="text-gray-400 hover:text-gray-600 text-xs leading-none" aria-label="취소">✕</button>
              </span>
            ) : (
              <span
                key={c.id}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
                  bg-gray-100 text-gray-700
                  dark:bg-gray-800 dark:text-gray-300"
              >
                <button
                  onClick={() => startEditPrice(c)}
                  className="flex items-center gap-1 hover:text-orange-500 transition-colors"
                  title="탭해서 가격 편집"
                >
                  {c.name}
                  {c.price ? (
                    <span className="text-xs font-normal text-orange-400">{fmtPrice(c.price)}</span>
                  ) : (
                    <span className="text-xs text-gray-300 dark:text-gray-600">₩?</span>
                  )}
                </button>
                <button
                  onClick={() => removeCandidate(c.id)}
                  className="text-gray-400 hover:text-red-400 transition-colors text-xs leading-none"
                  aria-label={`${c.name} 삭제`}
                >✕</button>
              </span>
            )
          )}
          {candidates.length === 0 && (
            <p className="text-sm text-gray-400 dark:text-gray-500 py-1">후보를 추가해보세요!</p>
          )}
        </div>

        {/* Add Form */}
        <div className="flex gap-2">
          <input
            ref={nameInputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCandidate()}
            placeholder="메뉴 이름"
            maxLength={20}
            className="flex-1 min-w-0 px-4 py-2.5 rounded-xl text-sm
              border border-gray-200 dark:border-gray-700
              bg-white dark:bg-gray-900
              text-gray-900 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-600
              focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-200 dark:focus:ring-orange-900/40"
          />
          <div className="relative flex-shrink-0">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">₩</span>
            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCandidate()}
              placeholder="가격"
              min={0}
              className="w-24 pl-7 pr-2 py-2.5 rounded-xl text-sm
                border border-gray-200 dark:border-gray-700
                bg-white dark:bg-gray-900
                text-gray-900 dark:text-gray-100
                placeholder:text-gray-400 dark:placeholder:text-gray-600
                focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-200 dark:focus:ring-orange-900/40
                [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none
                [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
          <button
            onClick={addCandidate}
            className="px-4 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-semibold
              hover:bg-orange-600 active:scale-95 transition-all flex-shrink-0"
          >
            추가
          </button>
        </div>
        <p className="text-xs text-gray-300 dark:text-gray-600 mt-2">메뉴 칩을 탭하면 가격을 편집할 수 있어요</p>
      </div>
    </div>
  );
}
