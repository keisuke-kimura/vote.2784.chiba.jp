'use client';

import { useMemo, useState } from 'react';
import FilterPanel from './FilterPanel';

export type CandidateItem = {
  id: string;
  name: string;
  alias: string;
  kana: string;
  kind: string;
  party: string;
  card: React.ReactNode; // 中身はサーバー側で作ったカード。ここでは出す・隠すだけを決める
};

const FIELD = 'h-12 w-full rounded-lg border border-ink-muted bg-white px-3 text-base';
const squash = (s: string) => s.replace(/\s/g, '');

export default function CandidateFilter({ items }: { items: CandidateItem[] }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const [party, setParty] = useState('');

  // 選択肢の人数は、もう一方の条件に合う人だけで数える（選んだら0人、とならないように）
  const count = (k: string, p: string) => items.filter((i) => (!k || i.kind === k) && (!p || i.party === p)).length;
  const kinds = useMemo(() => ['新人', '現職', '元職'].filter((k) => items.some((i) => i.kind === k)), [items]);
  const parties = useMemo(() => {
    const n = (p: string) => items.filter((i) => i.party === p).length;
    return [...new Set(items.map((i) => i.party))].sort((a, b) => n(b) - n(a) || a.localeCompare(b, 'ja'));
  }, [items]);

  const q = squash(query);
  const shown = items.filter(
    (i) => (!kind || i.kind === kind) && (!party || i.party === party) && (!q || [i.name, i.alias, i.kana].some((s) => squash(s).includes(q))),
  );

  const filtering = !!(q || kind || party);

  return (
    <div>
      <FilterPanel
        label="名前・政党で探す"
        tint="bg-leaf-tint"
        cols="sm:grid-cols-3"
        active={[query.trim() && `「${query.trim()}」`, kind, party].filter((x): x is string => !!x)}
        onClear={() => {
          setQuery('');
          setKind('');
          setParty('');
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-bold">名前・よみがな</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="例：わたなべ" className={FIELD} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">新人・現職</span>
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={FIELD}>
            <option value="">すべて</option>
            {kinds.map((k) => (
              <option key={k} value={k} disabled={count(k, party) === 0}>
                {k}（{count(k, party)}人）
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">政党・所属</span>
          <select value={party} onChange={(e) => setParty(e.target.value)} className={FIELD}>
            <option value="">すべて</option>
            {parties.map((p) => (
              <option key={p} value={p} disabled={count(kind, p) === 0}>
                {p}（{count(kind, p)}人）
              </option>
            ))}
          </select>
        </label>
      </FilterPanel>

      {/* 全員を出しているときの人数は、ページの見出しの下にある */}
      <p className={filtering ? 'mb-3 mt-6 font-bold' : 'mt-6'} aria-live="polite">
        {filtering && `${items.length}人のうち${shown.length}人`}
      </p>

      {shown.length === 0 ? (
        <p className="border-t border-line py-10">条件に合う立候補予定者はいません。まだ確認できていない人は載っていないため、名前や政党の条件を変えてください。</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((i) => (
            <li key={i.id} className="flex flex-col rounded-2xl border border-line p-5 sm:p-6">
              {i.card}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
