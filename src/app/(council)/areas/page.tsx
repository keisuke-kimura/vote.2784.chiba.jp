import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section, ext } from '@/components/council/ui';
import AreaMap from '@/components/council/AreaMap';
import { AREA_SOURCES, AREA_TINT, areas } from '@/data/council/areas';

export const metadata: Metadata = seo(
  '地域から探す - 船橋市議会議員選挙 2027',
  '船橋市の5つの地域（南部・西部・中部・東部・北部）ごとに、その地域の地名が出てくる一般質問と、前回2023年の投票率（推計）をまとめています。',
);

export default function AreasPage() {
  const maxRate = Math.max(...areas.map((a) => a.turnout2023.rate ?? 0));
  return (
    <CouncilShell current="areas" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '地域から探す' }]}>
      <PageHeader
        title="地域から探す"
        lead="市は全域を5つの地域に分けています。地域を選ぶと、その地域の町名・駅名が出てくる一般質問と、質問した議員、前回の投票率を見られます。"
      />
      <div className={CONTAINER}>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
          <AreaMap className="mx-auto w-full max-w-[260px] sm:max-w-[380px]" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {areas.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/areas/${a.slug}`}
                  className={`flex h-full flex-col rounded-2xl p-4 hover:outline hover:outline-2 hover:outline-ink sm:p-5 ${AREA_TINT[a.slug].tint}`}
                >
                  <span className="flex items-center gap-2 text-xl font-bold text-ink">
                    <span className="size-4 rounded-full border-2 border-night" style={{ background: AREA_TINT[a.slug].fill }} aria-hidden="true" />
                    {a.name}
                  </span>
                  <span className="mt-1 text-sm text-ink-sub">{a.communities.join('・')}</span>
                  <span className="mt-auto pt-3 text-sm text-ink">
                    地名が出てくる一般質問 <span className="font-bold tabular-nums">{a.items.length}項目</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Section
          accent="sun"
          title="前回（2023年）の地域別の投票率"
          note="市議選の投票区ごとの数を、地域に割り振って足し上げた推計です。市が公表している地域別の数字ではありません。"
        >
          <dl className="max-w-[640px] space-y-3">
            {areas.map((a) => (
              <div key={a.slug} className="grid grid-cols-[3.5em_1fr_4.5em] items-center gap-3">
                <dt className="font-bold">{a.name}</dt>
                <dd className="h-5 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                  <span
                    className="block h-full rounded-full border-2 border-night"
                    style={{ width: `${((a.turnout2023.rate ?? 0) / maxRate) * 100}%`, background: AREA_TINT[a.slug].fill }}
                  />
                </dd>
                <dd className="text-right font-bold tabular-nums">{a.turnout2023.rate?.toFixed(2)}%</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-ink-sub">市全体は34.73%。投票者には期日前投票・不在者投票をした人を含みます。</p>
        </Section>

        <Section accent="leaf" title="この地域分けについて">
          <ul className="max-w-[46em] list-disc space-y-2 pl-5">
            <li>
              <strong>市議選は市全体で1つの選挙区です。</strong>議員に担当の地域はなく、どの地域の有権者もすべての候補者に投票できます。
            </li>
            <li>地域は、市が計画づくりで使っている5つの「行政ブロック」です。その下に24の地区コミュニティがあります。</li>
            <li>
              一般質問は、項目名に地域の町名や駅名が入っているものを機械的に拾っています。市全体の話をしている質問や、地名を出していない質問は入りません。
            </li>
            <li>議員の自宅や事務所の場所は使っていません。</li>
            <li>
              投票区の中には2つの地域にまたがるものがあり、主な地域に入れて数えています。2023年当時の投票区の範囲は、その後の区割り変更からさかのぼって推定しました。
            </li>
          </ul>
          <ul className="mt-4 space-y-1 text-sm">
            {AREA_SOURCES.map((s) => (
              <li key={s.url}>
                出典：
                <a href={s.url} {...ext} className="link">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </CouncilShell>
  );
}
