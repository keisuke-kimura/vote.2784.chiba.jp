import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { KaihaDot, PageHeader, Section, ext } from '@/components/council/ui';
import AreaMap from '@/components/council/AreaMap';
import { AREA_SOURCES, areas, getArea } from '@/data/council/areas';
import { councilMembers, councilMeta } from '@/data/council';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return areas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = getArea((await params).slug);
  if (!a) return {};
  return seo(
    `${a.name} - 地域から探す - 船橋市議会議員選挙 2027`,
    `船橋市${a.name}（${a.communities.join('・')}）の地名が出てくる一般質問と、質問した議員、2023年市議選の投票率（推計）をまとめています。`,
  );
}

const n = (x: number) => x.toLocaleString('ja-JP');

export default async function AreaPage({ params }: Params) {
  const a = getArea((await params).slug);
  if (!a) notFound();
  const byId = new Map(councilMembers.map((m) => [m.id, m]));
  const order = councilMeta.kaiha.map((k) => k.name);
  const members = a.members
    .map((x) => ({ ...x, m: byId.get(x.id)! }))
    .filter((x) => x.m)
    .sort((p, q) => order.indexOf(p.m.kaiha) - order.indexOf(q.m.kaiha) || p.m.profile.kana.localeCompare(q.m.profile.kana, 'ja'));
  const t = a.turnout2023;

  return (
    <CouncilShell current="areas" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '地域から探す', href: '/areas' }, { label: a.name }]}>
      <PageHeader title={`${a.name}の地域`} lead={`地区コミュニティ：${a.communities.join('・')}`}>
        <dl className="mt-5 grid max-w-[640px] grid-cols-2 gap-2 sm:grid-cols-3">
          {[
            ['地名が出てくる一般質問', `${a.items.length}項目`, 'bg-sea-tint'],
            ['質問した議員', `${members.length}人`, 'bg-leaf-tint'],
            ['2023年の投票率（推計）', `${t.rate?.toFixed(2)}%`, 'bg-sun-tint'],
          ].map(([k, v, c]) => (
            <div key={k} className={`flex flex-col rounded-2xl px-4 py-2 ${c}`}>
              <dt className="text-sm text-ink-sub">{k}</dt>
              <dd className="mt-auto text-xl font-bold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <div className={CONTAINER}>
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_minmax(0,300px)]">
          <div>
            <h2 className="text-lg font-bold">主な駅</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {a.stations.map((s) => (
                <li key={s} className="rounded-full bg-surface px-3 leading-8">
                  {s}
                </li>
              ))}
            </ul>
            <h2 className="mt-6 text-lg font-bold">町名</h2>
            <p className="mt-2 max-w-[46em] leading-[1.9]">{a.towns.join('、')}</p>
          </div>
          <AreaMap current={a.slug} className="mx-auto w-full max-w-[220px] sm:max-w-[300px]" />
        </div>

        <Section
          accent="sea"
          title="地名が出てくる一般質問をした議員"
          note="会派ごとに並べ、今任期にこの地域の町名・駅名が入る項目を質問した数を添えています。議員に担当の地域はありません。"
        >
          {members.length === 0 ? (
            <p>この地域の地名が入る質問はありません。</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {members.map(({ m, count }) => (
                <li key={m.id}>
                  <Link
                    href={`/members/${m.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 leading-9 hover:bg-sun-tint"
                  >
                    <KaihaDot kaiha={m.kaiha} />
                    <span className="font-bold text-key">{m.name}</span>
                    <span className="text-sm tabular-nums text-ink-sub">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section accent="coral" title="質問の項目" note="新しい順。項目名を押すと、市議会の一般質問の通告のページを開きます（外部サイト）。">
          {a.items.length === 0 ? (
            <p>この地域の地名が入る質問はありません。</p>
          ) : (
            <ul className="border-t border-ink">
              {a.items.map((it, i) => {
                const m = byId.get(it.m);
                return (
                  <li key={i} className="grid gap-x-4 border-b border-line py-2.5 sm:grid-cols-[7.5em_10em_1fr]">
                    <span className="text-sm tabular-nums text-ink-sub">{it.d.replaceAll('-', '/')}</span>
                    <span className="text-sm">
                      {m && (
                        <>
                          <KaihaDot kaiha={m.kaiha} className="mr-1.5" />
                          <Link href={`/members/${m.id}`} className="link">
                            {m.name}
                          </Link>
                        </>
                      )}
                    </span>
                    <span>
                      <a href={it.u} {...ext} className="link break-words">
                        {it.t}
                      </a>
                      <span className="ml-2 whitespace-nowrap text-xs text-ink-sub">（{it.w.join('・')}）</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section accent="sun" title="2023年市議選の投票（推計）" note="市が公表している地域別の数字ではありません。投票区ごとの数を、この地域に割り振って足し上げたものです。">
          <dl className="grid max-w-[640px] grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-ink-sub">投票区</dt>
            <dd className="tabular-nums">
              {t.districts}区{t.mixed > 0 && <span className="text-sm text-ink-sub">（うち{t.mixed}区はほかの地域にもまたがる）</span>}
            </dd>
            <dt className="text-ink-sub">有権者</dt>
            <dd className="tabular-nums">{n(t.electors)}人</dd>
            <dt className="text-ink-sub">投票した人</dt>
            <dd className="tabular-nums">{n(t.voters)}人（期日前・不在者投票を含む）</dd>
            <dt className="text-ink-sub">投票率</dt>
            <dd className="font-bold tabular-nums">{t.rate?.toFixed(2)}%（市全体 34.73%）</dd>
          </dl>
        </Section>

        <ul className="mt-8 space-y-1 text-sm">
          {AREA_SOURCES.map((s) => (
            <li key={s.url}>
              出典：
              <a href={s.url} {...ext} className="link">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/areas" className="link">
              地域の分け方と注意点
            </Link>
          </li>
        </ul>
      </div>
    </CouncilShell>
  );
}
