'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ChevronRight } from 'lucide-react';
import type { BillSummary } from '@/types/council';

type Props = {
  bills: BillSummary[]; // 新しい順
  sessions: string[];
  kinds: { name: string; note: string }[];
};

const PAGE = 40;
const PASSED = ['可決', '採択', '採択送付', '認定', '同意', '異議なし', '撤回承認'];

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

  const reset = () => setLimit(PAGE);
  const chip = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-sm border transition-colors ${
      active ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
    }`;

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <label className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-blue-400">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              reset();
            }}
            placeholder="件名で検索（例：給食、補正予算、意見書）"
            className="w-full outline-none text-sm bg-transparent"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className={chip(kind === '')} onClick={() => { setKind(''); reset(); }}>
            すべての種類
          </button>
          {kinds.map((k) => (
            <button key={k.name} className={chip(kind === k.name)} onClick={() => { setKind(k.name); reset(); }} title={k.note}>
              {k.name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <select
            value={session}
            onChange={(e) => {
              setSession(e.target.value);
              reset();
            }}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm bg-white"
            aria-label="会期"
          >
            <option value="">すべての会期</option>
            {sessions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={result}
            onChange={(e) => {
              setResult(e.target.value as typeof result);
              reset();
            }}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm bg-white"
            aria-label="結果"
          >
            <option value="">すべての結果</option>
            <option value="passed">可決・採択など</option>
            <option value="rejected">否決・不採択</option>
          </select>
          <span className="text-sm text-gray-500 ml-auto">{filtered.length}件</span>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {filtered.slice(0, limit).map((b) => {
          const passed = PASSED.includes(b.result);
          const total = b.yesCount + b.noCount;
          return (
            <li key={b.slug}>
              <Link
                href={`/council/votes/${b.slug}`}
                className="flex gap-3 items-center bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">
                    {b.session}・{b.kind}
                    {b.no}・{b.date.replaceAll('-', '/')}
                  </p>
                  <p className="font-semibold text-gray-900 mt-1 break-words leading-snug">{b.title}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        passed ? 'bg-blue-50 text-blue-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {b.result}
                    </span>
                    <span className="text-xs text-gray-600">
                      賛成 {b.yesCount}・反対 {b.noCount}
                    </span>
                    <span className="flex h-1.5 w-24 rounded-full overflow-hidden bg-gray-100" aria-hidden>
                      <span className="bg-blue-400" style={{ width: `${total ? (b.yesCount / total) * 100 : 0}%` }} />
                      <span className="bg-rose-400" style={{ width: `${total ? (b.noCount / total) * 100 : 0}%` }} />
                    </span>
                  </div>
                  {b.noKaiha.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1.5 break-words">
                      反対：{b.noKaiha.map(shortKaiha).join('、')}
                    </p>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 shrink-0" />
              </Link>
            </li>
          );
        })}
      </ul>
      {filtered.length === 0 && <p className="text-sm text-gray-500 mt-6 text-center">条件に合う案件はありません。</p>}
      {filtered.length > limit && (
        <div className="text-center mt-6">
          <button
            onClick={() => setLimit((l) => l + PAGE)}
            className="px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:border-gray-500"
          >
            さらに表示（残り{filtered.length - limit}件）
          </button>
        </div>
      )}
    </div>
  );
}
