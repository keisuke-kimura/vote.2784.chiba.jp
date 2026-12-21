import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { KaihaDot, Section, VoteRatio, ext } from '@/components/council/ui';
import { councilMeta } from '@/data/council';
import { bills, getBill, kaihaLabel } from '@/data/council/bills';
import type { BillVote } from '@/types/council';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return bills.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const b = getBill((await params).slug);
  if (!b) return {};
  return seo(
    `${b.title}（${b.kind}${b.no}）の賛否 - 船橋市議会議員選挙 2027`,
    `${b.session}の${b.kind}${b.no}「${b.title}」は${b.result}（賛成${b.yesCount}、反対${b.noCount}）。${b.summary ?? '会派・議員ごとの賛否を載せています。'}`,
  );
}

function voteShort(v: string) {
  return v === '議長（表決権なし）' ? '議長' : v;
}

function Names({ list }: { list: BillVote[] }) {
  if (list.length === 0) return <span className="text-ink-muted">—</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {list.map((v) => {
        const cls = `inline-flex items-center rounded-full px-2.5 text-[15px] leading-7 ${
          v.differs ? 'border-2 border-ink bg-sun-tint font-bold' : 'bg-surface'
        }`;
        const label = (
          <>
            {v.name}
            {v.differs && <span className="ml-0.5">※</span>}
            {v.vote !== '賛成' && v.vote !== '反対' && <span className="text-ink-sub">（{voteShort(v.vote)}）</span>}
          </>
        );
        return (
          <li key={v.name}>
            {v.id ? (
              <Link href={`/members/${v.id}`} className={`${cls} text-key hover:underline underline-offset-4`}>
                {label}
              </Link>
            ) : (
              <span className={cls}>{label}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default async function BillPage({ params }: Params) {
  const b = getBill((await params).slug);
  if (!b) notFound();

  const order = councilMeta.kaiha.map((k) => k.name);
  const groups = new Map<string, BillVote[]>();
  for (const v of b.votes) {
    if (!groups.has(v.kaiha)) groups.set(v.kaiha, []);
    groups.get(v.kaiha)!.push(v);
  }
  const groupList = [...groups.entries()].sort(([a], [c]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(c) + 1 || 99));
  const others = b.votes.filter((v) => v.vote !== '賛成' && v.vote !== '反対');
  const anyDiffers = b.votes.some((v) => v.differs);
  const idx = bills.findIndex((x) => x.slug === b.slug);
  const prev = bills[idx - 1];
  const next = bills[idx + 1];
  const isPetition = b.kind === '陳情' || b.kind === '請願';

  return (
    <CouncilShell
      current="votes"
      breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '議案ごとの賛否', href: '/votes' }, { label: `${b.kind}${b.no}` }]}
    >
      <div className={`${CONTAINER} pt-6 pb-8`}>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-sub">
          <span className="rounded-full bg-sea-tint px-3 text-sm font-bold leading-7 text-ink">
            {b.kind}
            {b.no}
          </span>
          <span className="whitespace-nowrap">{b.session}</span>
          <span className="whitespace-nowrap">{b.date.replaceAll('-', '/')} 議決</span>
        </p>
        <h1 className="mt-1 max-w-[30em] text-[26px] font-bold leading-[1.5] break-words sm:text-[32px]">{b.title}</h1>
        {b.submitter && <p className="mt-3 max-w-[46em] text-ink-sub break-words">{b.submitter.replace(/:/g, '：')}</p>}

        {b.summary && b.summarySource && (
          <section aria-labelledby="summary-h" className="mt-6 max-w-[720px] rounded-2xl border-2 border-sea bg-white px-5 py-4">
            <h2 id="summary-h" className="text-base font-bold">
              {isPetition ? 'どんな陳情・請願？' : 'どんな議案？'}
            </h2>
            <p className="mt-1.5 text-[17px] leading-[1.8]">{b.summary}</p>
            <p className="mt-2 text-sm text-ink-sub">
              市の公開資料（{b.summarySource.kind.replace(/（.*$/, '')}）をもとに、AIで短くまとめたものです。正確な内容は
              <a href={b.summarySource.url} {...ext} className="link">
                原文
              </a>
              で確認してください。
            </p>
          </section>
        )}

        <div className="mt-8 max-w-[720px]">
          <dl className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="flex flex-col rounded-2xl bg-sun-tint px-4 py-3">
              <dt className="text-sm text-ink-sub">結果</dt>
              <dd className="mt-auto whitespace-nowrap text-[22px] font-bold leading-tight min-[400px]:text-[26px] sm:text-[28px]">{b.result}</dd>
            </div>
            <div className="flex flex-col rounded-2xl bg-key-tint px-4 py-3">
              <dt className="text-sm text-ink-sub">{isPetition ? '採択に賛成' : '賛成'}</dt>
              <dd className="mt-auto text-[28px] font-bold leading-tight tabular-nums text-yes">{b.yesCount}</dd>
            </div>
            <div className="flex flex-col rounded-2xl bg-coral-tint px-4 py-3">
              <dt className="text-sm text-ink-sub">{isPetition ? '採択に反対' : '反対'}</dt>
              <dd className="mt-auto text-[28px] font-bold leading-tight tabular-nums text-no">{b.noCount}</dd>
            </div>
          </dl>
          <VoteRatio yes={b.yesCount} no={b.noCount} className="mt-4 h-3 rounded-full" />
          {others.length > 0 && (
            <p className="mt-3 text-sm text-ink-sub">
              採決に加わらなかった議員：{others.map((v) => `${v.name}（${voteShort(v.vote)}）`).join('、')}
            </p>
          )}
        </div>
      </div>

      <div className={CONTAINER}>
        <Section accent="sea"
          title="会派ごとの賛否"
          note={
            <>
              会派は議決した当時のものです。{isPetition && `${b.kind}の「賛成」は採択に賛成、「反対」は採択に反対したという意味です。`}
              {anyDiffers && '※と黄色の枠は、会派の態度と異なる投票をした議員です。'}
            </>
          }
        >
          <table className="hidden w-full border-collapse text-[15px] md:table">
              <thead>
                <tr className="border-b-2 border-ink text-left text-sm">
                  <th scope="col" className="w-[10em] py-2.5 pr-4 font-bold">会派</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">
                    <span className="mr-1.5 inline-block size-2.5 rounded-full bg-yes" aria-hidden="true" />
                    賛成
                  </th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">
                    <span className="mr-1.5 inline-block size-2.5 rounded-full bg-no" aria-hidden="true" />
                    反対
                  </th>
                  <th scope="col" className="w-[8em] py-2.5 font-bold">その他</th>
                </tr>
              </thead>
              <tbody>
                {groupList.map(([kaiha, vs]) => (
                  <tr key={kaiha} className="border-b border-line align-top">
                    <th scope="row" className="py-3 pr-4 text-left font-bold">
                      <KaihaDot kaiha={kaiha} className="mr-2" />
                      {kaiha}
                      <span className="block text-sm font-normal text-ink-sub">{vs.length}人</span>
                    </th>
                    <td className="py-3 pr-4">
                      <Names list={vs.filter((v) => v.vote === '賛成')} />
                    </td>
                    <td className="py-3 pr-4">
                      <Names list={vs.filter((v) => v.vote === '反対')} />
                    </td>
                    <td className="py-3">
                      <Names list={vs.filter((v) => v.vote !== '賛成' && v.vote !== '反対')} />
                    </td>
                  </tr>
                ))}
              </tbody>
          </table>

          {/* スマホ：会派ごとに縦に並べる */}
          <div className="border-t border-ink md:hidden">
            {groupList.map(([kaiha, vs]) => {
              const rest = vs.filter((v) => v.vote !== '賛成' && v.vote !== '反対');
              return (
                <section key={kaiha} className="border-b border-line py-3">
                  <h3 className="font-bold">
                    <KaihaDot kaiha={kaiha} className="mr-2" />
                    {kaiha}
                    <span className="ml-2 text-sm font-normal text-ink-sub">{vs.length}人</span>
                  </h3>
                  <dl className="mt-1 grid grid-cols-[3.5em_1fr] gap-y-1">
                    <dt className="text-sm text-ink-sub">賛成</dt>
                    <dd>
                      <Names list={vs.filter((v) => v.vote === '賛成')} />
                    </dd>
                    <dt className="text-sm text-ink-sub">反対</dt>
                    <dd>
                      <Names list={vs.filter((v) => v.vote === '反対')} />
                    </dd>
                    {rest.length > 0 && (
                      <>
                        <dt className="text-sm text-ink-sub">その他</dt>
                        <dd>
                          <Names list={rest} />
                        </dd>
                      </>
                    )}
                  </dl>
                </section>
              );
            })}
          </div>
          {b.votes.some((v) => !v.id) && (
            <p className="mt-3 text-sm text-ink-sub">リンクのない議員は、任期の途中で議員でなくなった人です。</p>
          )}
          <dl className="mt-6 grid max-w-[720px] gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-bold">賛成した会派・議員（会派としての態度）</dt>
              <dd className="mt-1">{b.yesKaiha.map(kaihaLabel).join('、') || 'なし'}</dd>
            </div>
            <div>
              <dt className="text-sm font-bold">反対した会派・議員（会派としての態度）</dt>
              <dd className="mt-1">{b.noKaiha.map(kaihaLabel).join('、') || 'なし'}</dd>
            </div>
          </dl>
        </Section>

        <Section accent="sun" title="出典">
          <ul className="space-y-1.5">
            <li>
              <a href={b.source} {...ext} className="link">
                船橋市議会「議決結果」（外部サイト）
              </a>
            </li>
            {b.pdf && (
              <li>
                <a href={b.pdf} {...ext} className="link">
                  船橋市議会「各議員の賛否」（PDF、外部サイト）
                </a>
              </li>
            )}
          </ul>
          <p className="mt-3 max-w-[46em] text-sm text-ink-sub">
            {b.pdf
              ? '議員ごとの賛否は、PDF の表をプログラムで読み取ったものです。議決結果ページの会派ごとの記載とすべて照らし合わせていますが、正確な情報は原典で確認してください。'
              : '議員ごとの賛否の PDF はまだ公開されていません。議員ごとの賛否は、議決結果ページにある会派ごとの態度、会派と違う投票をした議員の注記、退席・欠席の記載から割り出したものです。PDF が公開されたら照らし合わせます。'}
          </p>
        </Section>

        <nav aria-label="前後の案件" className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <div className="min-w-0">
              <p className="text-sm text-ink-sub">前の案件</p>
              <Link href={`/votes/${prev.slug}`} className="link break-words">
                {prev.title}
              </Link>
            </div>
          ) : (
            <span />
          )}
          {next && (
            <div className="min-w-0 sm:text-right">
              <p className="text-sm text-ink-sub">次の案件</p>
              <Link href={`/votes/${next.slug}`} className="link break-words">
                {next.title}
              </Link>
            </div>
          )}
        </nav>
      </div>
    </CouncilShell>
  );
}
