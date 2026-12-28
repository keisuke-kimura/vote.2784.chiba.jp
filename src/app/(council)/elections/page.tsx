import type { Metadata } from 'next';
import Link from 'next/link';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { ButtonLink, PageHeader, Section, ext } from '@/components/council/ui';
import { VoteSpread } from '@/components/council/Elections';
import { OVERVIEW_URL, border, byElections, formatVotes, generalElections, generalHistory, jpDate } from '@/data/council/elections';

export const metadata: Metadata = seo(
  '過去の選挙結果 - 船橋市議会議員選挙 2027',
  '船橋市議会議員選挙の過去の結果です。2007年から2023年までの全候補者の得票と当落、当選した人の最少得票、1937年からの投票率をまとめています。',
);

const round = (v: number) => formatVotes(Math.round(v));

export default function ElectionsPage() {
  const lows = generalElections.map((e) => border(e).last.votes);
  const counts = generalElections.map((e) => e.candidates);
  const history = [...generalHistory].reverse();
  return (
    <CouncilShell breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '過去の選挙結果' }]}>
      <PageHeader
        title="過去の選挙結果"
        lead={`船橋市議選は4年に1度あり、市全体から50人を選びます。2007年からの5回は${Math.min(...counts)}〜${Math.max(...counts)}人が立候補し、当選した人の最少得票は${round(Math.min(...lows))}〜${round(Math.max(...lows))}票でした。`}
      />
      <div className={CONTAINER}>
        <Section
          id="border"
          accent="sun"
          title="何票で当選している？"
          note="点1つが候補者1人です。青い点が当選、白い点が落選で、オレンジの縦線が、当選した人の最少得票です。左端が0票、右端が9,000票です。"
        >
          <ul className="space-y-4">
            {generalElections.map((e) => {
              const { last, next } = border(e);
              return (
                <li key={e.year} className="rounded-2xl border border-line p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="text-xl font-bold">
                      <Link href={`/elections/${e.year}`} className="link">
                        {e.year}年の結果
                      </Link>
                    </h3>
                    <p className="text-sm text-ink-sub">{jpDate(e.date)}投票</p>
                  </div>
                  <div className="mt-3">
                    <VoteSpread e={e} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
                    {[
                      ['立候補', `${e.candidates}人`],
                      ['最多得票', `${round(e.results[0].votes)}票`],
                      ['当選した人の最少', `${round(last.votes)}票`],
                      ['次点', `${round(next.votes)}票`],
                      ['投票率', `${e.turnout.toFixed(2)}%`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-sm text-ink-sub">{k}</dt>
                        <dd className="text-lg font-bold tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            得票は小数点以下を四捨五入しています。過去の結果であり、2027年に何票で当選できるかを示すものではありません。出典：
            {generalElections.map((e, i) => (
              <span key={e.year}>
                {i > 0 && '、'}
                <a href={e.source} {...ext} className="link">
                  船橋市選挙管理委員会 {e.year}年 開票結果
                </a>
              </span>
            ))}
          </p>
        </Section>

        <Section id="turnout" accent="sea" title="投票率の移り変わり" note="一般選挙22回分です。棒の上の端が100%です。">
          <div className="flex h-56 items-stretch gap-[3px] sm:gap-2" aria-hidden="true">
            {generalHistory.map((h) => (
              <div key={h.date} className="flex min-w-0 flex-1 flex-col">
                <span className="hidden text-center text-xs tabular-nums lg:block">{Math.round(h.turnout)}%</span>
                <span className="relative mt-1 flex-1 overflow-hidden rounded-md bg-surface">
                  <span className="absolute inset-x-0 bottom-0 rounded-t-md bg-sea" style={{ height: `${h.turnout}%` }} />
                </span>
                <span className="mt-1 hidden text-center text-xs tabular-nums sm:block">{h.date.slice(0, 4)}</span>
              </div>
            ))}
          </div>
          <p className="mt-1 flex justify-between text-xs tabular-nums sm:hidden" aria-hidden="true">
            <span>1937年</span>
            <span>2023年</span>
          </p>
          <p className="mt-4">
            最も高かったのは1942年の84.44%です。1995年に39.28%と初めて4割を切りました。2023年は34.73%で、有権者のおよそ3人に1人の投票でした。
          </p>
          <details className="mt-4 rounded-2xl border border-line px-4 py-3">
            <summary className="cursor-pointer font-bold text-key">22回分の数字を見る</summary>
            <table className="mt-3 w-full text-[15px]">
              <thead>
                <tr className="border-b border-line text-right text-sm">
                  <th scope="col" className="py-2 text-left">投票日</th>
                  <th scope="col" className="py-2">選ぶ人数</th>
                  <th scope="col" className="py-2">立候補</th>
                  <th scope="col" className="hidden py-2 sm:table-cell">有権者</th>
                  <th scope="col" className="py-2">投票率</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.date} className="border-b border-line-weak text-right tabular-nums">
                    <th scope="row" className="py-1.5 text-left font-normal">
                      <time dateTime={h.date}>{h.date.replaceAll('-', '/')}</time>
                    </th>
                    <td className="py-1.5">{h.seats}人</td>
                    <td className="py-1.5">{h.candidates}人</td>
                    <td className="hidden py-1.5 sm:table-cell">{h.voters.toLocaleString('ja-JP')}人</td>
                    <td className="py-1.5">{h.turnout.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
          <p className="mt-3 text-sm text-ink-sub">
            出典：
            <a href={OVERVIEW_URL} {...ext} className="link">
              船橋市議会「議会の概要 Ⅺ 選挙」（PDF）
            </a>
          </p>
        </Section>

        <Section id="by-elections" accent="coral" title="補欠選挙">
          <p>
            議員に欠員があると、市長選と同じ日に補欠選挙が行われることがあります。{byElections.map((e) => `${e.year}年`).join('・')}は、いずれも1人を選ぶ選挙でした。
          </p>
          <div className="mt-4">
            <ButtonLink href="/elections/by-elections" variant="secondary">
              補欠選挙の結果を見る
            </ButtonLink>
          </div>
        </Section>
      </div>
    </CouncilShell>
  );
}
