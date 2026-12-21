import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { KaihaDot, PageHeader, Section, ext } from '@/components/council/ui';
import { ThemeIcon } from '@/components/council/Illustrations';
import { getTheme, themes } from '@/data/council/themes';
import { councilMembers, councilMeta } from '@/data/council';
import { getBill } from '@/data/council/bills';
import { candidatePath, candidates2027 } from '@/data/council/candidates';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return themes.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = getTheme((await params).slug);
  if (!t) return {};
  return seo(
    `${t.name} - テーマから探す - 船橋市議会議員選挙 2027`,
    `「${t.name}」について一般質問をした議員と質問の項目、関わる議案の賛否、このテーマを掲げる立候補予定者をまとめています。`,
  );
}

const SHOW = 40;

export default async function ThemePage({ params }: Params) {
  const t = getTheme((await params).slug);
  if (!t) notFound();
  const byId = new Map(councilMembers.map((m) => [m.id, m]));
  const order = councilMeta.kaiha.map((k) => k.name);
  // 回数の順位づけにしないよう、会派順・五十音順に並べて回数を添える
  const members = t.members
    .map((x) => ({ ...x, m: byId.get(x.id)! }))
    .filter((x) => x.m)
    .sort((a, b) => order.indexOf(a.m.kaiha) - order.indexOf(b.m.kaiha) || a.m.profile.kana.localeCompare(b.m.profile.kana, 'ja'));
  const bills = t.bills.map((s) => getBill(s)).filter((b) => b !== undefined);
  const cands = candidates2027.filter((c) => t.candidates.includes(c.name));
  const items = t.items;

  const Item = ({ it }: { it: (typeof items)[number] }) => {
    const m = byId.get(it.m);
    return (
      <li className="grid gap-x-4 border-b border-line py-2.5 sm:grid-cols-[7.5em_10em_1fr]">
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
        <a href={it.u} {...ext} className="link break-words">
          {it.t}
        </a>
      </li>
    );
  };

  return (
    <CouncilShell
      current="themes"
      breadcrumbs={[{ label: 'トップ', href: '/' }, { label: 'テーマから探す', href: '/themes' }, { label: t.name }]}
    >
      <PageHeader title={t.name}>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <ThemeIcon slug={t.slug} className="size-16" />
          <dl className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-4">
            {[
              ['一般質問', `${items.length}項目`, 'bg-sea-tint'],
              ['質問した議員', `${members.length}人`, 'bg-leaf-tint'],
              ['関わる議案', `${bills.length}件`, 'bg-coral-tint'],
              ['掲げる立候補予定者', `${cands.length}人`, 'bg-sun-tint'],
            ].map(([k, v, c]) => (
              <div key={k} className={`flex flex-col rounded-2xl px-4 py-2 ${c}`}>
                <dt className="text-sm text-ink-sub">{k}</dt>
                <dd className="mt-auto text-xl font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </PageHeader>

      <div className={CONTAINER}>
        <Section
          accent="sea"
          title="質問した議員"
          note="会派ごとに並べ、今任期にこのテーマに入る項目を質問した数を添えています。数の多さで良し悪しは判断できません。"
        >
          {members.length === 0 ? (
            <p>このテーマに入る質問はありません。</p>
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

        {cands.length > 0 && (
          <Section accent="sun" title="掲げる立候補予定者" note={`本人や政党が発表した政策に、このテーマの言葉が入っている人です。載っているのは表明を確認できた${candidates2027.length}人の中からだけで、発表の早い政党に偏っています。`}>
            <ul className="flex flex-wrap gap-2">
              {cands.map((c) => (
                <li key={c.name}>
                  <Link href={candidatePath(c)} className="inline-flex items-center gap-2 rounded-full bg-sun-tint px-3 leading-9 hover:underline">
                    <span className="font-bold">{c.name}</span>
                    <span className="text-sm text-ink-sub">
                      {c.kind}・{c.party}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section accent="coral" title="質問の項目" note="新しい順。項目名を押すと、市議会の一般質問の通告のページを開きます（外部サイト）。">
          {items.length === 0 ? (
            <p>このテーマに入る質問はありません。</p>
          ) : (
            <>
              <ul className="border-t border-ink">
                {items.slice(0, SHOW).map((it, i) => (
                  <Item key={i} it={it} />
                ))}
              </ul>
              {items.length > SHOW && (
                <details className="mt-3">
                  <summary className="inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-key px-6 font-bold text-key hover:bg-key-tint">
                    残りの{items.length - SHOW}項目を表示する
                  </summary>
                  <ul className="mt-3 border-t border-ink">
                    {items.slice(SHOW).map((it, i) => (
                      <Item key={i} it={it} />
                    ))}
                  </ul>
                </details>
              )}
            </>
          )}
        </Section>

        <Section accent="leaf" title="関わる議案の賛否" note="全会一致で可決・採択されなかった議案・陳情のうち、件名にこのテーマの言葉が入るものです。">
          {bills.length === 0 ? (
            <p>このテーマに入る議案はありません。</p>
          ) : (
            <ul className="border-t border-ink">
              {bills.slice(0, 30).map((b) => (
                <li key={b.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line py-2.5">
                  <Link href={`/votes/${b.slug}`} className="link min-w-0 break-words">
                    {b.title}
                  </Link>
                  <span className="text-sm text-ink-sub">
                    {b.result}・賛成{b.yesCount} 反対{b.noCount}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {bills.length > 30 && (
            <p className="mt-3 text-sm">
              ほか{bills.length - 30}件は<Link href="/votes" className="link">議案ごとの賛否</Link>で件名を検索できます。
            </p>
          )}
        </Section>

        <p className="mt-4 text-sm text-ink-sub">
          テーマは、質問の項目や件名を言葉で機械的に振り分けたものです（
          <Link href="/themes" className="link">
            分け方
          </Link>
          ）。
        </p>
      </div>
    </CouncilShell>
  );
}
