import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section, ext } from '@/components/council/ui';
import { ResultTable } from '@/components/council/Elections';
import { border, formatVotes, generalElections, getGeneralElection, jpDate } from '@/data/council/elections';

type PageProps = { params: Promise<{ year: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return generalElections.map((e) => ({ year: String(e.year) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const e = getGeneralElection((await params).year);
  if (!e) return {};
  return seo(
    `${e.year}年 船橋市議会議員選挙の結果（全${e.candidates}人の得票）`,
    `${jpDate(e.date)}に投票された船橋市議会議員一般選挙の結果です。立候補した${e.candidates}人全員の得票と当落、投票率（${e.turnout.toFixed(2)}%）を載せています。`,
  );
}

export default async function ElectionYearPage({ params }: PageProps) {
  const e = getGeneralElection((await params).year);
  if (!e) notFound();
  const { last, next } = border(e);
  const hasParty = e.results.some((r) => r.party);
  return (
    <CouncilShell breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '過去の選挙結果', href: '/elections' }, { label: `${e.year}年` }]}>
      <PageHeader
        title={`${e.year}年 船橋市議会議員選挙の結果`}
        lead={`${jpDate(e.date)}に投票がありました。${e.candidates}人が立候補し、得票の多い順に${e.seats}人が当選しました。`}
      >
        <dl className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {[
            ['当選した人の最少得票', `${formatVotes(last.votes)}票`, 'bg-sun-tint'],
            ['次点', `${formatVotes(next.votes)}票`, 'bg-coral-tint'],
            ['投票率', `${e.turnout.toFixed(2)}%`, 'bg-sea-tint'],
            ['有権者', `${e.voters.toLocaleString('ja-JP')}人`, 'bg-leaf-tint'],
          ].map(([k, v, tint]) => (
            <div key={k} className={`rounded-2xl p-4 ${tint}`}>
              <dt className="text-sm text-ink-sub">{k}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{v}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>
      <div className={CONTAINER}>
        <Section
          id="results"
          accent="sea"
          title={`全候補者${e.candidates}人の得票`}
          note={`太い線が、当選と落選の境目です。名前のリンクは、いまの議員と、2027年の立候補予定者のページにつながります。`}
        >
          <ResultTable e={e} />
          <p className="mt-3 text-sm text-ink-sub">
            名前{hasParty && 'と党派'}は、選挙のときの表記です。{!hasParty && 'この年の市の開票結果には、党派が載っていません。'}
            得票の小数は、同じ名字などで分けられた票（按分票）によるものです。出典：
            <a href={e.source} {...ext} className="link">
              船橋市選挙管理委員会 {e.year}年 開票結果
            </a>
          </p>
        </Section>
        <nav aria-label="ほかの年の結果" className="border-t border-line pt-6">
          <p className="font-bold">ほかの年の結果</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {generalElections
              .filter((o) => o.year !== e.year)
              .map((o) => (
                <li key={o.year}>
                  <Link href={`/elections/${o.year}`} className="link">
                    {o.year}年
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/elections/by-elections" className="link">
                補欠選挙
              </Link>
            </li>
            <li>
              <Link href="/elections" className="link">
                5回分を比べる
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </CouncilShell>
  );
}
