'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { CouncilMemberSummary } from '@/types/council';
import { KaihaDot } from './ui';
import FilterPanel from './FilterPanel';
import { ThemeIcon } from './Illustrations';

type ThemeOption = { slug: string; name: string; counts: Record<string, number> };

type SortKey = 'kaiha' | 'kana' | 'termDesc' | 'questionsDesc' | 'themeDesc';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'kaiha', label: '会派順' },
  { key: 'kana', label: '名前順（五十音）' },
  { key: 'termDesc', label: '期数が多い順' },
  { key: 'questionsDesc', label: '一般質問をした割合が高い順' },
  { key: 'themeDesc', label: '選んだテーマの質問が多い順' },
];

/** よく取り上げたテーマ（テーマを選んでいるときは、そのテーマを先頭に） */
function Themes({ m, sel }: { m: CouncilMemberSummary; sel?: ThemeOption }) {
  const list = sel
    ? [{ slug: sel.slug, name: sel.name, count: sel.counts[m.id] ?? 0 }, ...m.themes.filter((t) => t.slug !== sel.slug)].slice(0, 3)
    : m.themes;
  if (list.length === 0) return <span className="text-sm text-ink-sub">—</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {list.map((t) => (
        <span
          key={t.slug}
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 text-[13px] leading-7 ${
            sel?.slug === t.slug ? 'bg-sun font-bold' : 'bg-surface'
          }`}
        >
          <ThemeIcon slug={t.slug} className="size-4" />
          {t.name}
          <span className="tabular-nums text-ink-sub">{t.count}</span>
        </span>
      ))}
    </span>
  );
}

type Props = {
  members: CouncilMemberSummary[];
  kaihaOrder: string[];
  sessionsInTerm: number;
  statusCheckedAt: string;
  themeOptions: ThemeOption[];
};

/** 在任中の会期のうち一般質問をした割合（補欠選挙で途中から議員になった人を不利にしないため） */
const rate = (m: CouncilMemberSummary) => (m.questionCount != null && m.questionSessions ? m.questionCount / m.questionSessions : -1);

const FIELD = 'h-12 w-full rounded-lg border border-ink-muted bg-white px-3 text-base';

function status(s: CouncilMemberSummary['status2027']) {
  return s === '不明' ? '表明なし' : s.replace('に立候補予定', '');
}

export default function MemberList({ members, kaihaOrder, sessionsInTerm, statusCheckedAt, themeOptions }: Props) {
  const [theme, setTheme] = useState('');
  const themeSel = themeOptions.find((t) => t.slug === theme);
  const [kaiha, setKaiha] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('kaiha');
  const [term, setTerm] = useState<number | null>(null);
  const termCounts = useMemo(() => {
    const max = Math.max(...members.map((m) => m.term ?? 0));
    return Array.from({ length: max }, (_, i) => ({ term: i + 1, n: members.filter((m) => m.term === i + 1).length }));
  }, [members]);
  const maxN = Math.max(...termCounts.map((x) => x.n));

  // トップの議席図からの「?kaiha=」を反映
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get('kaiha');
    if (k && kaihaOrder.includes(k)) setKaiha(k);
  }, [kaihaOrder]);

  const shown = useMemo(() => {
    const q = query.trim();
    const list = members.filter(
      (m) => (!kaiha || m.kaiha === kaiha) && (!themeSel || (themeSel.counts[m.id] ?? 0) > 0) && (term === null || m.term === term) && (!q || m.name.includes(q) || m.kana.includes(q)),
    );
    const byKana = (a: CouncilMemberSummary, b: CouncilMemberSummary) => a.kana.localeCompare(b.kana, 'ja');
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'kana':
          return byKana(a, b);
        case 'termDesc':
          return (b.term ?? 0) - (a.term ?? 0) || byKana(a, b);
        case 'themeDesc':
          return (themeSel?.counts[b.id] ?? 0) - (themeSel?.counts[a.id] ?? 0) || byKana(a, b);
        case 'questionsDesc':
          return rate(b) - rate(a) || (b.questionCount ?? -1) - (a.questionCount ?? -1) || byKana(a, b);
        default:
          return kaihaOrder.indexOf(a.kaiha) - kaihaOrder.indexOf(b.kaiha) || (b.term ?? 0) - (a.term ?? 0) || byKana(a, b);
      }
    });
  }, [themeSel, members, kaiha, query, sort, kaihaOrder, term]);

  return (
    <div>
      <section aria-labelledby="term-hist" className="mb-6 rounded-2xl bg-sea-tint p-4 sm:p-6">
        <h2 id="term-hist" className="font-bold">当選回数（期数）で見る</h2>
        <p className="mt-1 text-sm text-ink-sub">棒を押すと、その期数の議員だけを表示します。棒の下の数字が期数、上の数字が人数です。</p>
        <div className="mt-4 flex items-end gap-1.5 sm:gap-2" role="group" aria-label="期数で絞り込む">
          {termCounts.map(({ term: tm, n }) => {
            const on = term === tm;
            return (
              <button
                key={tm}
                type="button"
                aria-pressed={on}
                disabled={n === 0}
                onClick={() => setTerm(on ? null : tm)}
                className="group flex flex-1 flex-col items-center gap-1 disabled:opacity-40"
              >
                <span className="text-sm font-bold tabular-nums">{n}</span>
                <span
                  className={`w-full rounded-t-md border-2 border-night ${on ? 'bg-sun' : 'bg-sea group-hover:bg-sun-tint'}`}
                  style={{ height: `${n ? Math.max(8, (n / maxN) * 96) : 2}px` }}
                />
                <span className={`whitespace-nowrap text-xs tabular-nums sm:text-sm ${on ? 'font-bold' : ''}`}>
                  {tm}
                  <span className="hidden sm:inline">期</span>
                </span>
              </button>
            );
          })}
        </div>
        {term !== null && (
          <button type="button" onClick={() => setTerm(null)} className="mt-3 text-sm font-bold text-key underline underline-offset-4">
            {term}期の絞り込みをやめる
          </button>
        )}
      </section>

      <FilterPanel
        label="名前・会派で探す"
        tint="bg-leaf-tint"
        active={[query && `「${query}」`, kaiha, themeSel && `テーマ：${themeSel.name}`, sort !== 'kaiha' && SORTS.find((s) => s.key === sort)?.label].filter((x): x is string => !!x)}
        onClear={() => {
          setQuery('');
          setKaiha('');
          setTheme('');
          setSort('kaiha');
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-bold">名前・よみがな</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="例：たきぐち" className={FIELD} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">会派</span>
          <select value={kaiha} onChange={(e) => setKaiha(e.target.value)} className={FIELD}>
            <option value="">すべての会派</option>
            {kaihaOrder.map((k) => (
              <option key={k} value={k}>
                {k}（{members.filter((m) => m.kaiha === k).length}人）
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">一般質問のテーマ</span>
          <select
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value);
              setSort(e.target.value ? 'themeDesc' : 'kaiha');
            }}
            className={FIELD}
          >
            <option value="">すべてのテーマ</option>
            {themeOptions.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}（{Object.keys(t.counts).length}人）
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">並び順</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={FIELD}>
            {SORTS.filter((s) => s.key !== 'themeDesc' || themeSel).map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </FilterPanel>

      <p className="mt-6 mb-2 font-bold" aria-live="polite">
        {shown.length}人
      </p>

      {shown.length === 0 ? (
        <p className="border-t border-line py-10">条件に合う議員はいません。名前や会派の条件を変えてください。</p>
      ) : (
        <>
          {/* PC：表 */}
          <table className="hidden w-full border-collapse text-[15px] md:table">
            <thead>
              <tr className="border-b-2 border-ink bg-sea-tint text-left text-sm">
                <th scope="col" className="py-2.5 pr-3 font-bold">氏名</th>
                <th scope="col" className="py-2.5 pr-3 font-bold">会派</th>
                <th scope="col" className="py-2.5 pr-3 font-bold text-right">期数</th>
                <th scope="col" className="py-2.5 pr-3 font-bold text-right">
                  一般質問
                  <span className="block text-xs font-normal text-ink-sub">{sessionsInTerm}会期中</span>
                </th>
                <th scope="col" className="py-2.5 pr-3 font-bold">
                  よく取り上げたテーマ
                  <span className="block text-xs font-normal text-ink-sub">一般質問の項目数</span>
                </th>
                <th scope="col" className="whitespace-nowrap py-2.5 font-bold">
                  2027年の選挙
                  <span className="block text-xs font-normal text-ink-sub">{statusCheckedAt}時点</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((m) => (
                <tr key={m.id} className="border-b border-line align-middle hover:bg-sun-tint">
                  <th scope="row" className="py-3 pr-3 text-left font-normal">
                    <div className="flex items-center gap-3">
                      {m.photo && (
                        <Image src={m.photo} alt="" width={40} height={50} className="h-[50px] w-10 shrink-0 object-cover" />
                      )}
                      <div>
                        <span className="block text-xs text-ink-sub">{m.kana}</span>
                        <Link href={`/members/${m.id}`} className="link text-base font-bold">
                          {m.name}
                        </Link>
                        {m.role && <span className="ml-2 text-xs text-ink-sub">{m.role}</span>}
                      </div>
                    </div>
                  </th>
                  <td className="py-3 pr-3">
                    <span className="inline-flex items-center gap-2">
                      <KaihaDot kaiha={m.kaiha} />
                      {m.kaiha}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">{m.term}期</td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {m.questionCount ?? '—'}回
                    {m.questionSessions !== sessionsInTerm && (
                      <span className="block text-xs text-ink-sub">在任{m.questionSessions}会期中</span>
                    )}
                  </td>
                  <td className="py-3 pr-3">
                    <Themes m={m} sel={themeSel} />
                  </td>
                  <td className="py-3">{status(m.status2027)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* スマホ：リスト */}
          <ul className="space-y-2 md:hidden">
            {shown.map((m) => (
              <li key={m.id}>
                <Link href={`/members/${m.id}`} className="block rounded-2xl border border-line px-4 py-3 hover:bg-sun-tint">
                  <span className="flex gap-3">
                    {m.photo && <Image src={m.photo} alt="" width={48} height={60} className="h-[60px] w-12 shrink-0 object-cover" />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-ink-sub">{m.kana}</span>
                      <span className="text-lg font-bold text-key underline underline-offset-4">{m.name}</span>
                      {m.role && <span className="ml-2 text-xs text-ink-sub">{m.role}</span>}
                      <span className="mt-0.5 flex items-center gap-1.5 text-sm text-ink">
                        <KaihaDot kaiha={m.kaiha} />
                        {m.kaiha}・{m.term}期
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        <span className="rounded-full bg-sea-tint px-2.5 leading-6">一般質問 {m.questionCount ?? '—'}回{m.questionSessions !== sessionsInTerm && `（在任${m.questionSessions}会期中）`}</span>
                        <span className={`rounded-full px-2.5 leading-6 ${m.status2027 === '不明' || m.status2027 === '確認中' ? 'bg-surface' : 'bg-sun-tint'}`}>
                          2027年：{status(m.status2027)}
                        </span>
                      </span>
                      <span className="mt-2 block">
                        <Themes m={m} sel={themeSel} />
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
