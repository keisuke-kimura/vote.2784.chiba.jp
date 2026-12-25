'use client';

import { useId, useState } from 'react';

/** 検索・絞り込み欄。最初は閉じておき、押すと開く。使っている条件は閉じたままでも見えるようにする */
export default function FilterPanel({
  label,
  active,
  onClear,
  tint,
  cols = 'sm:grid-cols-2 lg:grid-cols-4',
  children,
}: {
  label: string;
  active: string[];
  onClear: () => void;
  tint: string;
  cols?: string; // 項目の数に合わせた列の数
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`rounded-2xl ${tint}`}>
      <div className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-key bg-white px-4 font-bold text-key hover:bg-key-tint"
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          {label}
          <svg viewBox="0 0 20 20" className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true">
            <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {active.map((a) => (
          <span key={a} className="rounded-full bg-white px-3 text-sm font-bold leading-8">
            {a}
          </span>
        ))}
        {active.length > 0 && (
          <button type="button" onClick={onClear} className="text-sm font-bold text-key underline underline-offset-4">
            条件をすべて外す
          </button>
        )}
      </div>
      <div id={id} hidden={!open} className={`grid gap-3 border-t border-white/80 p-4 sm:gap-4 sm:p-6 ${cols}`}>
        {children}
      </div>
    </div>
  );
}
