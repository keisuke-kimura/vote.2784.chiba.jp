'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { BillSummary } from '@/types/council';
import { VoteRatio } from './ui';

type Props = {
  bills: BillSummary[]; // 新しい順
  sessions: string[];
  kinds: { name: string; note: string }[];
};

const PAGE = 40;
const PASSED = ['可決', '採択', '採択送付', '認定', '同意', '異議なし', '撤回承認'];
const FIELD = 'h-12 w-full rounded-lg border border-ink-muted bg-white px-3 text-base';

function shortKaiha(k: string) {
  const m = k.match(/^無所属\((.+)\)$/);
  return m ? m[1] : k;
}

export default function BillList({ bills, sessions, kinds }: Props) {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('');
  const [session, setSession] = useState('');
  const [result, setResult] = useState<'' | 'passed' | 'rejected'>('');
  const [limit, setLimit] = useState(PAGE);

  const filtered = useMemo(() => {
    const kw = q.trim();
    return bills.filter(
      (b) =>
        (!kind || b.kind === kind) &&
        (!session || b.session === session) &&
        (!result || (result === 'passed') === PASSED.includes(b.result)) &&
        (!kw || b.title.includes(kw)),
    );
  }, [bills, q, kind, session, result]);

  const update = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setLimit(PAGE);
  };

  return (
    <div>
      <div className="grid gap-4 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="mb-1 block text-sm font-bold">件名</span>
          <input value={q} onChange={(e) => update(setQ)(e.target.value)} placeholder="例：補正予算" className={FIELD} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">種類</span>
          <select value={kind} onChange={(e) => update(setKind)(e.target.value)} className={FIELD}>
            <option value="">すべての種類</option>
            {kinds.map((k) => (
              <option key={k.name} value={k.name}>
                {k.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">会期</span>
          <select value={session} onChange={(e) => update(setSession)(e.target.value)} className={FIELD}>
            <option value="">すべての会期</option>
            {sessions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">結果</span>
          <select value={result} onChange={(e) => update(setResult)(e.target.value as typeof result)} className={FIELD}>
            <option value="">すべての結果</option>
            <option value="passed">可決・採択など</option>
            <option value="rejected">否決・不採択</option>
          </select>
        </label>
      </div>

      <p className="mt-6 mb-2 text-sm text-ink-sub" aria-live="polite">
        {filtered.length}件
      </p>

      {filtered.length === 0 ? (
        <p className="border-t border-line py-10">条件に合う案件はありません。件名や絞り込みの条件を変えてください。</p>
      ) : (
        <ul className="border-t border-ink">
          {filtered.slice(0, limit).map((b) => (
            <li key={b.slug} className="grid gap-x-8 gap-y-2 border-b border-line py-4 md:grid-cols-[1fr_15em]">
              <div className="min-w-0">
                <p className="text-sm text-ink-sub">
                  {b.session}、{b.kind}
                  {b.no}、{b.date.replaceAll('-', '/')}
                </p>
                <Link href={`/council/votes/${b.slug}`} className="link text-[17px] font-bold break-words">
                  {b.title}
                </Link>
                {b.noKaiha.length > 0 && (
                  <p className="mt-1 text-sm text-ink-sub break-words">反対：{b.noKaiha.map(shortKaiha).join('、')}</p>
                )}
              </div>
              <div className="text-sm">
                <p>
                  <span className="font-bold">{b.result}</span>
                  <span className="ml-3 tabular-nums">
                    賛成 {b.yesCount}、反対 {b.noCount}
                  </span>
                </p>
                <VoteRatio yes={b.yesCount} no={b.noCount} className="mt-1.5 max-w-[15em]" />
              </div>
            </li>
          ))}
        </ul>
      )}
      {filtered.length > limit && (
        <div className="mt-6">
          <button
            onClick={() => setLimit((l) => l + PAGE)}
            className="inline-flex min-h-12 items-center rounded-lg border border-key bg-white px-6 font-bold text-key hover:bg-key-tint"
          >
            続きを表示する（残り{filtered.length - limit}件）
          </button>
        </div>
      )}
    </div>
  );
}
