'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CATEGORY_LABEL, selectQuestions, type MatchCategory } from '@/lib/match-select';

export type MatchMember = { id: string; name: string; kaiha: string };
export type MatchBill = {
  slug: string;
  title: string;
  kind: string;
  label: string;
  date: string;
  summary: string | null;
  result: string;
  gap: number; // 賛成と反対の差。小さいほど割れた議案
  cat: MatchCategory; // 市長提出の議案 / 市の請願・陳情 / 国への意見書
  nt: string; // 年度などを除いた件名（似た件名を続けて出さないため）
  themes: string[];
  v: string; // 現職議員の投票（members の順。y / n / -）
  k: Record<string, 'y' | 'n' | 's'>; // 会派の態度（s は会派内で割れた）
};
type Answer = 'y' | 'n' | 'u';
type Props = {
  bills: MatchBill[];
  members: MatchMember[];
  kaihaOrder: string[];
  kaihaColors: Record<string, string>;
  themes: { slug: string; name: string }[];
};

// 50人近い議員の差が見えるよう、最初から多めに出す（少ないと一致数がほとんど同じになる）
const MIN_TOTAL = 15;
const FIRST_TOTAL = 20;
const MORE = 10;

const isPetition = (b: MatchBill) => b.kind === '陳情' || b.kind === '請願';
const yesLabel = (b: MatchBill) => (isPetition(b) ? '採択に賛成' : '賛成');
const noLabel = (b: MatchBill) => (isPetition(b) ? '採択に反対' : '反対');
/** テーマ選びに出す「国への意見書」（国への意見書・国に向けた陳情をまとめて選ぶ） */
const KUNI = 'kuni';

export default function MatchQuiz({ bills, members, kaihaOrder, kaihaColors, themes }: Props) {
  const [step, setStep] = useState<'pick' | 'quiz' | 'result'>('pick');
  const [picked, setPicked] = useState<string[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [pos, setPos] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [sortByMatch, setSortByMatch] = useState(false);
  const bySlug = useMemo(() => new Map(bills.map((b) => [b.slug, b])), [bills]);
  const themeName = useMemo(() => new Map(themes.map((t) => [t.slug, t.name])), [themes]);

  /** 選んだテーマに当てはまる議案（選ばなければすべて） */
  const pool = (themeList: string[]) =>
    themeList.length === 0
      ? bills
      : bills.filter((b) => b.themes.some((t) => themeList.includes(t)) || (themeList.includes(KUNI) && b.cat === 'national'));
  const firstCount = (themeList: string[]) =>
    Math.min(pool(themeList).length, themeList.length === 0 ? FIRST_TOTAL : Math.max(MIN_TOTAL, themeList.length * 5));

  const start = () => {
    const q = selectQuestions(pool(picked), firstCount(picked)).map((b) => b.slug);
    setQueue(q);
    setPos(0);
    setAnswers({});
    setStep('quiz');
    window.scrollTo({ top: 0 });
  };

  const more = () => {
    const asked = queue.map((s) => bySlug.get(s)!);
    const add = selectQuestions(pool(picked), MORE, asked).map((b) => b.slug);
    if (add.length === 0) return;
    setQueue([...queue, ...add]);
    setPos(queue.length);
    setStep('quiz');
  };

  const answer = (a: Answer) => {
    const slug = queue[pos];
    setAnswers({ ...answers, [slug]: a });
    if (pos + 1 < queue.length) setPos(pos + 1);
    else {
      setStep('result');
      window.scrollTo({ top: 0 });
    }
  };

  const remaining = pool(picked).filter((b) => !queue.includes(b.slug)).length;

  if (step === 'pick') {
    return (
      <div className="max-w-[760px]">
        <h2 className="text-xl font-bold">1. 気になるテーマを選んでください</h2>
        <p className="mt-1 text-sm text-ink-sub">いくつでも選べます。選ばなければ、すべての議案から出します。</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {[...themes, { slug: KUNI, name: CATEGORY_LABEL.national }].map((t) => {
            const on = picked.includes(t.slug);
            return (
              <li key={t.slug}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPicked((p) => (p.includes(t.slug) ? p.filter((x) => x !== t.slug) : [...p, t.slug]))}
                  className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 font-bold ${
                    on ? 'border-night bg-sun' : 'border-line bg-white hover:border-night'
                  }`}
                >
                  {on && <span aria-hidden="true" className="mr-1">✓</span>}
                  {t.name}
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={start}
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-key px-8 font-bold text-white shadow-[0_3px_0_#10265c] hover:bg-key-strong"
        >
          {picked.length === 0 ? 'すべての議案から始める' : `${picked.length}つのテーマで始める`}（{firstCount(picked)}問）
        </button>

        <div className="mt-8 rounded-2xl bg-surface p-5 text-sm">
          <h3 className="font-bold">はじめに知っておいてほしいこと</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>出す議案は機械的なルールで選んでいます。「市長提出の議案」「市の暮らしの請願・陳情」「国への意見書」を4：4：2の割合で混ぜ、それぞれの中で「賛成と反対の差が小さかった（意見が割れた）順」に出します。年度違いの同じ議案や、似た件名の議案は続けて出しません。このサイトが重要だと判断して選んだものではありません。</li>
            <li>「国への意見書」は、国に意見を伝えるための議決です。国の政策の問題で比べたいときは、テーマで「国への意見書」を選んでください。</li>
            <li>議員の違いが見えるよう、最初に15〜20問出します。「わからない」で飛ばしてもかまいません。答える数が多いほど、結果の差がはっきりします。</li>
            <li>比べられるのは現職の議員だけです。新人には議会での投票の記録がありません。</li>
            <li>あなたの答えは、この端末の中だけで計算し、どこにも送りません。ページを閉じると消えます。</li>
            <li>一致の数は考えの近さの目安です。どの候補者がよいかを示すものではありません。</li>
          </ul>
        </div>
      </div>
    );
  }

  if (step === 'quiz') {
    const b = bySlug.get(queue[pos])!;
    return (
      <div className="max-w-[720px]">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-bold tabular-nums">
            {pos + 1} / {queue.length}問
          </span>
          <span className="flex flex-wrap justify-end gap-1">
            {b.themes.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-surface px-2.5 leading-6">
                {themeName.get(t)}
              </span>
            ))}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface" aria-hidden="true">
          <span className="block h-full rounded-full bg-sea" style={{ width: `${(pos / queue.length) * 100}%` }} />
        </div>

        <article className="mt-5 rounded-2xl border-2 border-night bg-white p-5 sm:p-6">
          <p className="text-sm text-ink-sub">{b.label}</p>
          <h2 className="mt-1 text-xl font-bold leading-[1.5] sm:text-2xl">{b.title}</h2>
          {b.summary && <p className="mt-3 leading-[1.8]">{b.summary}</p>}
          {isPetition(b) && <p className="mt-3 text-sm text-ink-sub">陳情・請願は、議会として「採択する（願いを受け入れる）」かどうかを決めます。</p>}
          <p className="mt-3 text-sm">
            <Link href={`/votes/${b.slug}`} target="_blank" className="link">
              この議案のページを別のタブで開く
            </Link>
            <span className="text-ink-sub">（会派の賛否も載っています）</span>
          </p>
        </article>

        <p className="mt-5 font-bold">あなたなら？</p>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <button type="button" onClick={() => answer('y')} className="min-h-14 rounded-2xl border-2 border-night bg-key-tint text-lg font-bold text-yes hover:bg-key hover:text-white">
            {yesLabel(b)}
          </button>
          <button type="button" onClick={() => answer('n')} className="min-h-14 rounded-2xl border-2 border-night bg-coral-tint text-lg font-bold text-no hover:bg-no hover:text-white">
            {noLabel(b)}
          </button>
          <button type="button" onClick={() => answer('u')} className="col-span-2 min-h-12 rounded-2xl border-2 border-line bg-white font-bold text-ink-sub hover:border-night sm:col-span-1 sm:min-h-14">
            わからない
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {pos > 0 && (
            <button type="button" onClick={() => setPos(pos - 1)} className="font-bold text-key underline underline-offset-4">
              ひとつ前に戻る
            </button>
          )}
          {Object.keys(answers).length > 0 && (
            <button type="button" onClick={() => setStep('result')} className="font-bold text-key underline underline-offset-4">
              ここまでの結果を見る
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <Result
      bills={queue.map((s) => bySlug.get(s)!).filter((b) => answers[b.slug])}
      answers={answers}
      members={members}
      kaihaOrder={kaihaOrder}
      kaihaColors={kaihaColors}
      sortByMatch={sortByMatch}
      setSortByMatch={setSortByMatch}
      onMore={remaining > 0 ? more : undefined}
      onRestart={() => setStep('pick')}
      onEdit={() => {
        setPos(0);
        setStep('quiz');
      }}
    />
  );
}

function Result({
  bills,
  answers,
  members,
  kaihaOrder,
  kaihaColors,
  sortByMatch,
  setSortByMatch,
  onMore,
  onRestart,
  onEdit,
}: {
  bills: MatchBill[];
  answers: Record<string, Answer>;
  members: MatchMember[];
  kaihaOrder: string[];
  kaihaColors: Record<string, string>;
  sortByMatch: boolean;
  setSortByMatch: (v: boolean) => void;
  onMore?: () => void;
  onRestart: () => void;
  onEdit: () => void;
}) {
  const answered = bills.filter((b) => answers[b.slug] !== 'u');
  const count = (pairs: ('y' | 'n' | 's' | '-' | undefined)[]) => {
    let same = 0;
    let total = 0;
    pairs.forEach((p, i) => {
      if (p !== 'y' && p !== 'n') return;
      total++;
      if (p === answers[answered[i].slug]) same++;
    });
    return { same, total };
  };
  const memberStats = members.map((m, i) => ({ ...m, ...count(answered.map((b) => b.v[i] as 'y' | 'n' | '-')) }));
  const kaihaStats = kaihaOrder.map((k) => ({
    name: k,
    ...count(answered.map((b) => b.k[k])),
    split: answered.filter((b) => b.k[k] === 's').length,
    members: memberStats.filter((m) => m.kaiha === k),
  }));
  const rate = (x: { same: number; total: number }) => (x.total ? x.same / x.total : -1);
  const kaihaRows = sortByMatch ? [...kaihaStats].sort((a, b) => rate(b) - rate(a)) : kaihaStats;
  const independents = memberStats.filter((m) => !kaihaOrder.includes(m.kaiha));
  const ans = (b: MatchBill) => (answers[b.slug] === 'y' ? yesLabel(b) : answers[b.slug] === 'n' ? noLabel(b) : 'わからない');

  const Bar = ({ same, total, color }: { same: number; total: number; color: string }) => (
    <span className="flex items-center gap-3">
      <span className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-surface" aria-hidden="true">
        <span className="block h-full rounded-full" style={{ width: total ? `${(same / total) * 100}%` : 0, background: color }} />
      </span>
      <span className="w-[6.5em] shrink-0 text-right text-sm tabular-nums">
        {total ? (
          <>
            <strong className="text-base">{same}</strong> / {total}件
          </>
        ) : (
          '対象なし'
        )}
      </span>
    </span>
  );

  return (
    <div>
      <div className="rounded-2xl bg-sun-tint p-5">
        <h2 className="text-xl font-bold">あなたの答えと同じだった数</h2>
        <p className="mt-1 text-sm">
          答えた{bills.length}件のうち、賛成・反対を選んだ{answered.length}件で比べています。「わからない」は数えていません。
        </p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {onMore && (
            <button type="button" onClick={onMore} className="font-bold text-key underline underline-offset-4">
              ほかの議案にも答える（{MORE}問）
            </button>
          )}
          <button type="button" onClick={onEdit} className="font-bold text-key underline underline-offset-4">
            答えを見直す
          </button>
          <button type="button" onClick={onRestart} className="font-bold text-key underline underline-offset-4">
            テーマを選び直す
          </button>
        </div>
      </div>

      {answered.length === 0 ? (
        <p className="mt-6">賛成か反対を選んだ議案がないので、比べられません。</p>
      ) : (
        <>
          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-lg font-bold">会派ごと</h3>
              <div role="group" aria-label="並び順" className="flex rounded-full border-2 border-night text-sm font-bold">
                {[
                  [false, '議席の多い順'],
                  [true, '一致の多い順'],
                ].map(([v, label]) => (
                  <button
                    key={String(v)}
                    type="button"
                    aria-pressed={sortByMatch === v}
                    onClick={() => setSortByMatch(v as boolean)}
                    className={`rounded-full px-3 py-1 ${sortByMatch === v ? 'bg-night text-white' : ''}`}
                  >
                    {label as string}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-sm text-ink-sub">会派の全員が同じ側に投票した議案で比べています。会派の中で賛否が分かれた議案は除いています。会派名を押すと、議員ごとの数が見られます。</p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {kaihaRows.map((k) => (
                <li key={k.name}>
                  <details className="group">
                    <summary className="grid cursor-pointer list-none gap-1 py-3 sm:grid-cols-[11em_1fr] sm:items-center sm:gap-4">
                      <span className="flex items-center gap-2 font-bold">
                        <span className="size-3 shrink-0 rounded-full" style={{ background: kaihaColors[k.name] ?? '#7f7f7f' }} aria-hidden="true" />
                        {k.name}
                        <span className="text-key transition-transform group-open:rotate-180" aria-hidden="true">
                          ▾
                        </span>
                      </span>
                      <Bar same={k.same} total={k.total} color={kaihaColors[k.name] ?? '#7f7f7f'} />
                    </summary>
                    <ul className="mb-3 ml-5 space-y-1.5 border-l-2 border-line pl-4">
                      {k.members.map((m) => (
                        <li key={m.id} className="grid gap-1 sm:grid-cols-[10em_1fr] sm:items-center sm:gap-4">
                          <Link href={`/members/${m.id}`} className="link text-sm">
                            {m.name}
                          </Link>
                          <Bar same={m.same} total={m.total} color="#8fa3c7" />
                        </li>
                      ))}
                      {k.split > 0 && <li className="text-xs text-ink-sub">会派の中で分かれた議案：{k.split}件</li>}
                    </ul>
                  </details>
                </li>
              ))}
            </ul>
            {independents.length > 0 && (
              <>
                <h4 className="mt-5 font-bold">会派に入っていない議員（無所属）</h4>
                <ul className="mt-2 space-y-1.5">
                  {(sortByMatch ? [...independents].sort((a, b) => rate(b) - rate(a)) : independents).map((m) => (
                    <li key={m.id} className="grid gap-1 sm:grid-cols-[11em_1fr] sm:items-center sm:gap-4">
                      <Link href={`/members/${m.id}`} className="link text-sm">
                        {m.name}
                      </Link>
                      <Bar same={m.same} total={m.total} color="#7f7f7f" />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="mt-10">
            <h3 className="text-lg font-bold">議案ごと</h3>
            <p className="mt-1 text-sm text-ink-sub">会派は議決した当時のものです。議案名を押すと、議員ごとの賛否が見られます。</p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {bills.map((b) => (
                <li key={b.slug} className="py-3">
                  <Link href={`/votes/${b.slug}`} className="link font-bold">
                    {b.title}
                  </Link>
                  <p className="mt-1 text-sm">
                    あなた：<strong>{ans(b)}</strong>
                    <span className="text-ink-sub">　結果：{b.result}</span>
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                    {kaihaOrder
                      .filter((k) => b.k[k])
                      .map((k) => (
                        <span
                          key={k}
                          className={`rounded-full px-2 leading-6 ${
                            b.k[k] === 'y' ? 'bg-key-tint text-yes' : b.k[k] === 'n' ? 'bg-coral-tint text-no' : 'bg-surface text-ink-sub'
                          } ${answers[b.slug] !== 'u' && b.k[k] === answers[b.slug] ? 'font-bold ring-2 ring-night' : ''}`}
                        >
                          {k}：{b.k[k] === 'y' ? '賛成' : b.k[k] === 'n' ? '反対' : '分かれた'}
                        </span>
                      ))}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink-sub">太い枠は、あなたの答えと同じだった会派です。</p>
          </section>

          <div className="mt-8 rounded-2xl bg-surface p-5 text-sm">
            <h3 className="font-bold">この結果の読み方</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>一致の数は、考えの近さの目安です。どの会派・議員がよいかを示すものではありません。</li>
              <li>議員が欠席・退席した議案や、議長として採決に加わらなかった議案は、その議員との比較から外しています。2025年の補欠選挙で当選した議員は、当選後の議案だけで比べています。そのため議員ごとに件数が違います。</li>
              <li>
                新人の立候補予定者は比べられません。
                <Link href="/candidates" className="link">
                  立候補予定者
                </Link>
                のページで、本人が掲げる政策を読んでください。
              </li>
              <li>なぜ賛成・反対したかは、議案のページや市議会の会議録で確かめてください。</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
