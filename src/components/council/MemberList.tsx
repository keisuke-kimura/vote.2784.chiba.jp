'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, ChevronRight } from 'lucide-react';
import type { CouncilMemberSummary } from '@/types/council';

type SortKey = 'kaiha' | 'kana' | 'termDesc' | 'questionsDesc';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'kaiha', label: '会派順' },
  { key: 'kana', label: '名前順' },
  { key: 'termDesc', label: '期数が多い順' },
  { key: 'questionsDesc', label: '一般質問が多い順' },
];

const STATUS_STYLE: Record<CouncilMemberSummary['status2027'], string> = {
  市議選に立候補予定: 'bg-blue-50 text-blue-700 border-blue-200',
  県議選に立候補予定: 'bg-purple-50 text-purple-700 border-purple-200',
  不明: 'bg-gray-50 text-gray-500 border-gray-200',
};

type Props = {
  members: CouncilMemberSummary[];
  kaihaOrder: string[];
  kaihaColors: Record<string, string>;
  sessionsInTerm: number;
};

export default function MemberList({ members, kaihaOrder, kaihaColors, sessionsInTerm }: Props) {
  const [kaiha, setKaiha] = useState<string>('すべて');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('kaiha');

  const shown = useMemo(() => {
    const q = query.trim();
    const list = members.filter(
      (m) => (kaiha === 'すべて' || m.kaiha === kaiha) && (!q || m.name.includes(q) || m.kana.includes(q)),
    );
    const byKana = (a: CouncilMemberSummary, b: CouncilMemberSummary) => a.kana.localeCompare(b.kana, 'ja');
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'kana':
          return byKana(a, b);
        case 'termDesc':
          return (b.term ?? 0) - (a.term ?? 0) || byKana(a, b);
        case 'questionsDesc':
          return (b.questionCount ?? -1) - (a.questionCount ?? -1) || byKana(a, b);
        default:
          return kaihaOrder.indexOf(a.kaiha) - kaihaOrder.indexOf(b.kaiha) || (b.term ?? 0) - (a.term ?? 0) || byKana(a, b);
      }
    });
  }, [members, kaiha, query, sort, kaihaOrder]);

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="relative flex-1">
            <span className="sr-only">名前で検索</span>
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="名前・よみがなで検索"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="sm:w-56">
            <span className="sr-only">並び替え</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="会派で絞り込み">
          {['すべて', ...kaihaOrder].map((k) => (
            <button
              key={k}
              onClick={() => setKaiha(k)}
              aria-pressed={kaiha === k}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors cursor-pointer ${
                kaiha === k ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {k}
              {k !== 'すべて' && (
                <span className="ml-1 opacity-70">{members.filter((m) => m.kaiha === k).length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3">{shown.length}名を表示</p>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {shown.map((m) => (
          <li key={m.id}>
            <Link
              href={`/council/members/${m.id}`}
              className="group flex gap-4 h-full bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 hover:shadow-md transition-all"
            >
              {m.photo && (
                <Image
                  src={m.photo}
                  alt={`${m.name}議員の写真`}
                  width={72}
                  height={90}
                  className="w-[72px] h-[90px] object-cover rounded-lg shrink-0 bg-gray-100"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 truncate">{m.kana}</p>
                    <p className="text-lg font-bold text-gray-900 group-hover:text-blue-700 truncate">{m.name}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 shrink-0 mt-3" />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${kaihaColors[m.kaiha] ?? ''}`}>{m.kaiha}</span>
                  <span className="text-xs text-gray-600">{m.term}期</span>
                  {m.birthYear && <span className="text-xs text-gray-600">・{m.birthYear}年生</span>}
                  {m.role && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-900 text-white">{m.role}</span>}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-50 rounded-lg px-2.5 py-1.5">
                    <dt className="text-gray-500">一般質問</dt>
                    <dd className="font-semibold text-gray-900">
                      {m.questionCount ?? '—'}
                      <span className="font-normal text-gray-500"> / {sessionsInTerm}会期</span>
                    </dd>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-2.5 py-1.5">
                    <dt className="text-gray-500">会派と異なる投票</dt>
                    <dd className="font-semibold text-gray-900">{m.differs ?? '—'}件</dd>
                  </div>
                </dl>
                <p className={`mt-2 inline-block text-xs px-2 py-0.5 rounded border ${STATUS_STYLE[m.status2027]}`}>
                  2027年：{m.status2027 === '不明' ? '動向不明' : m.status2027}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="text-center text-gray-500 py-12">該当する議員はいません</p>}
    </div>
  );
}
