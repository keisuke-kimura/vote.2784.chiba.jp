import type { Metadata } from 'next';
import { SITE_URL, seo } from '@/lib/seo';
import { personImage } from '@/lib/personImage';
import JsonLd from '@/components/JsonLd';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { CitedList } from '@/components/council/CitedText';
import { KaihaDot, Section, VoteTag, ext } from '@/components/council/ui';
import { ThemeIcon } from '@/components/council/Illustrations';
import { themeName } from '@/data/council/themes';
import { ageAt2027, councilMembers, councilMeta, getMember, voteItems } from '@/data/council';
import type { MemberVote } from '@/types/council';
import { VOTE_GROUP_LABEL, voteBreakdown, voteGroup } from '@/data/council/bills';
import { candidateForMember } from '@/data/council/candidates';
import { CandidacyBox } from '@/components/council/Candidacy';

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return councilMembers.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const m = getMember(id);
  if (!m) return {};
  return seo(
    `${m.name}（${m.kaiha}）- 船橋市議会議員 | 船橋市議会議員選挙 2027`,
    `船橋市議会議員 ${m.name}（${m.kaiha}、${m.term}期）の経歴、一般質問、議決での投票、政務活動費をまとめています。`,
    personImage(m.id, `${m.name}（現職・船橋市議会議員、会派：${m.kaiha}）`),
  );
}

function sessionLabel(s: string) {
  const m = s.match(/^R(\d+)-(\d+)$/);
  return m ? `令和${m[1]}年第${m[2]}回` : s;
}

const yen = (n: number | null) => (n == null ? '—' : `${n.toLocaleString('ja-JP')}円`);
const TH = 'py-2.5 pr-4 text-left text-sm font-bold';
const TD = 'py-3 pr-4 align-top';

export default async function CouncilMemberPage({ params }: PageProps) {
  const { id } = await params;
  const m = getMember(id);
  if (!m) notFound();

  const p = m.profile;
  const gq = m.generalQuestions;
  const asked = gq.list.filter((q) => !q.cancelled);
  const age = ageAt2027(m.birthYear);
  const officialSite = m.website;
  const links = p.links.filter((l) => l.url !== officialSite);
  const differing = m.votes.list.filter((v) => v.differs);
  const againstMayor = m.votes.list.filter((v) => v.vote === '反対' && voteGroup(voteItems[v.item]) === 'mayor');
  const breakdown = voteBreakdown(m.id);
  const hasActivities = p.activities.length > 0 || p.news.length > 0;
  const candidacy = candidateForMember(m.id);
  const byKaiha = m.expenses.some((e) => e.unit === '会派');
  // 一部の年度だけ報告書がない議員（補欠選挙で途中から議員になった人の、就任前の年度は除く）
  const missingYears =
    m.expenses.length > 0 && !m.election?.label.includes('補欠')
      ? [...new Set(councilMembers.flatMap((o) => o.expenses.map((e) => e.year)))].filter((y) => !m.expenses.some((e) => e.year === y))
      : [];

  const toc: [string, string][] = [
    ['policies', '本人が掲げる政策'],
    ['career', '経歴・選挙'],
    ['questions', '一般質問'],
    ['votes', '議決での投票'],
    ['expenses', '政務活動費'],
    ...(hasActivities ? ([['activities', '主な活動・報道']] as [string, string][]) : []),
    ['sources', '出典'],
  ];

  return (
    <CouncilShell
      current="members"
      breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '議員一覧', href: '/members' }, { label: m.name }]}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: m.name,
          alternateName: m.profile.kana,
          jobTitle: '船橋市議会議員',
          ...(m.birthYear ? { birthDate: String(m.birthYear) } : {}),
          memberOf: [
            { '@type': 'GovernmentOrganization', name: '船橋市議会' },
            { '@type': 'Organization', name: `${m.kaiha}（船橋市議会の会派）` },
          ],
          url: `${SITE_URL}/members/${m.id}`,
          ...(officialSite ? { sameAs: [officialSite] } : {}),
        }}
      />
      <div className={`${CONTAINER} pt-6 pb-8`}>
        <div className="flex flex-col gap-6 sm:flex-row">
          {m.photo && (
            <Image src={m.photo} alt={`${m.name}議員の写真`} width={160} height={200} priority className="h-[200px] w-40 object-cover" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-ink-sub">{p.kana}</p>
            <h1 className="text-[32px] font-bold leading-[1.4] sm:text-[36px]">{m.name}</h1>
            <dl className="mt-4 grid max-w-[640px] grid-cols-[7em_1fr] border-t border-line text-[15px]">
              <dt className="border-b border-line py-2 text-ink-sub">会派</dt>
              <dd className="border-b border-line py-2">
                <KaihaDot kaiha={m.kaiha} className="mr-2" />
                {m.kaiha}
                {m.kaihaRep && '（会派代表）'}
              </dd>
              <dt className="border-b border-line py-2 text-ink-sub">期数</dt>
              <dd className="border-b border-line py-2">{m.term}期</dd>
              {m.birthYear && (
                <>
                  <dt className="border-b border-line py-2 text-ink-sub">生年</dt>
                  <dd className="border-b border-line py-2">
                    {m.birthYear}年<span className="whitespace-nowrap">（2027年の選挙時 {age! - 1}〜{age}歳）</span>
                  </dd>
                </>
              )}
              {m.role && (
                <>
                  <dt className="border-b border-line py-2 text-ink-sub">役職</dt>
                  <dd className="border-b border-line py-2">{m.role}</dd>
                </>
              )}
              <dt className="border-b border-line py-2 text-ink-sub">委員会など</dt>
              <dd className="border-b border-line py-2">{m.committees || '—'}</dd>
            </dl>
            {(officialSite || links.length > 0) && (
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
                {officialSite && (
                  <li>
                    <a href={officialSite} {...ext} className="link">
                      公式サイト（外部サイト）
                    </a>
                  </li>
                )}
                {links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} {...ext} className="link">
                      {l.label}（外部サイト）
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {candidacy ? (
          <div className="mt-6">
            <CandidacyBox c={candidacy} />
          </div>
        ) : (
          <div className="mt-6 max-w-[720px] rounded-2xl bg-sun-tint px-5 py-4">
            <p className="font-bold">2027年の選挙：{m.status2027.status === '不明' ? `表明なし（${m.status2027.checkedAt ?? councilMeta.statusCheckedAt}時点）` : m.status2027.status === '確認中' ? `確認中（${m.status2027.checkedAt ?? councilMeta.statusCheckedAt}時点）` : m.status2027.status}</p>
            <p className="mt-1 text-sm text-ink-sub">
              {m.status2027.basis}
              {m.status2027.source && (
                <>
                  {' '}
                  <a href={m.status2027.source} {...ext} className="link">
                    出典
                  </a>
                </>
              )}
            </p>
          </div>
        )}

        {gq.note && <p className="mt-6 text-sm text-ink-sub">※{gq.note}</p>}
        {m.themes.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-bold">一般質問でよく取り上げたテーマ</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {m.themes.map((th) => (
                <li key={th.slug}>
                  <Link
                    href={`/themes/${th.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sea-tint py-1 pl-1.5 pr-3 font-bold text-ink hover:outline hover:outline-2 hover:outline-ink"
                  >
                    <ThemeIcon slug={th.slug} className="size-7" />
                    {themeName(th.slug)}
                    <span className="text-sm font-normal tabular-nums text-ink-sub">{th.count}項目</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <nav aria-label="このページの目次" className="mt-8">
          <p className="text-sm font-bold">このページの内容</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {toc.map(([href, label]) => (
              <li key={href}>
                <a href={`#${href}`} className="inline-block rounded-full border-2 border-key px-3.5 font-bold leading-8 text-key hover:bg-key-tint">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={CONTAINER}>
        <Section accent="sun"
          id="policies"
          title="本人が掲げる政策"
          note="議員本人のサイトや選挙公報などでの主張をまとめたものです。実績や効果をこのサイトで確かめたものではありません。"
        >
          <CitedList items={p.policies} sources={p.sources} empty="本人のサイトや選挙公報などから整理できる政策の情報は、まだありません。" />
        </Section>

        <Section accent="sea" id="career" title="経歴・選挙">
          {m.election && (
            <div className="mb-5">
              <p className="font-bold">{m.election.label}</p>
              <p>
                {[m.election.party, m.election.status].filter(Boolean).join('、')}
                {(m.election.party || m.election.status) && '、'}
                得票 {Number(m.election.votes).toLocaleString('ja-JP', { maximumFractionDigits: 3 })}票
                {m.election.rank && <>（{m.election.rank}位）</>}
              </p>
              <p className="mt-1 text-sm text-ink-sub">
                党派は選挙のときの届出・選挙公報の表記で、いまの所属とは違うことがあります。得票の小数は按分票によるものです。
              </p>
            </div>
          )}
          <CitedList items={p.career} sources={p.sources} />
        </Section>

        <Section accent="coral"
          id="questions"
          title={`一般質問（${asked.length}回）`}
          note={
            <>
              一般質問主意通告書に書かれた大項目です。実際のやりとりは会議録で確認してください。
              {gq.themes && gq.themes !== '—' && <>主なテーマ：{gq.themes}（キーワードによる機械的な分類）</>}
            </>
          }
        >
          {gq.list.length === 0 ? (
            <p className="text-ink-sub">今任期の一般質問はありません。</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-[15px]">
                <thead>
                  <tr className="border-y border-ink">
                    <th scope="col" className={`${TH} w-[9em]`}>会期</th>
                    <th scope="col" className={`${TH} w-[7em]`}>質問日</th>
                    <th scope="col" className={TH}>質問の項目</th>
                    <th scope="col" className={`${TH} w-[5em]`}>出典</th>
                  </tr>
                </thead>
                <tbody>
                  {gq.list.map((q) => (
                    <tr key={q.session + q.date} className="border-b border-line">
                      <th scope="row" className={`${TD} text-left font-normal whitespace-nowrap`}>
                        {sessionLabel(q.session)}
                      </th>
                      <td className={`${TD} whitespace-nowrap tabular-nums`}>
                        {q.date ? q.date.replaceAll('-', '/') : '—'}
                        {q.cancelled && <span className="block text-sm text-ink-sub">取りやめ</span>}
                      </td>
                      <td className={TD}>
                        <ul className="list-disc pl-4 marker:text-ink-muted">
                          {q.topics.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </td>
                      <td className={TD}>
                        <a href={q.source} {...ext} className="link text-sm">
                          通告書
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        <Section accent="leaf"
          id="votes"
          title="議決での投票"
          note="今任期（2023年5月〜2026年12月18日）の、全会一致で可決・採択されなかった議決が対象です。2026年12月18日の議決分は、議員ごとの賛否の PDF が未公開のため、議決結果ページの記載から割り出しています。請願・陳情への「反対」は、採択に反対したという意味です。"
        >
          <p className="mb-3 max-w-[720px] text-[15px]">
            賛成・反対の両方を並べています。全会一致の議決（{councilMeta.unanimousCount}件）は含まないため、どの議員も「反対」が実際より目立って見えることに注意してください。
          </p>
          <div className="overflow-x-auto">
            <table className="w-full max-w-[760px] border-collapse text-[15px]">
              <thead>
                <tr className="border-y border-ink">
                  <th scope="col" className={TH}>区分</th>
                  <th scope="col" className={`${TH} text-right`}>対象</th>
                  <th scope="col" className={`${TH} text-right`}>賛成</th>
                  <th scope="col" className={`${TH} text-right`}>反対</th>
                  <th scope="col" className={`${TH} text-right`}>
                    その他
                    <span className="block text-xs font-normal text-ink-sub">欠席・退席など</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((r) => (
                  <tr key={r.group} className="border-b border-line">
                    <th scope="row" className={`${TD} text-left font-normal`}>{VOTE_GROUP_LABEL[r.group]}</th>
                    <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>{r.total}件</td>
                    <td className={`${TD} whitespace-nowrap text-right font-bold tabular-nums`}>{r.yes}件</td>
                    <td className={`${TD} whitespace-nowrap text-right font-bold tabular-nums`}>{r.no}件</td>
                    <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>{r.other}件</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {breakdown.some((r) => r.group === 'withdraw') && (
            <p className="mt-2 text-sm text-ink-sub">
              「議案の撤回の承認」は、市長が出した議案を取り下げることを認めるかの議決です。議案の中身への賛否ではありません。
            </p>
          )}
          <VoteList title={`会派と異なる投票（${differing.length}件）`} list={differing} empty="会派と異なる投票はありません。" open />
          <VoteList title={`市長提出議案・認定・諮問への反対（${againstMayor.length}件）`} list={againstMayor} empty="反対した議案などはありません。" />
        </Section>

        <Section accent="sun"
          id="expenses"
          title="政務活動費"
          note="手書きの収支報告書（スキャン画像）を読み取ったもので、読み違いがあるかもしれません。正確な金額は原本で確認してください。"
        >
          {byKaiha && (
            <p className="mb-4 rounded-xl bg-notice px-4 py-3 text-[15px]">
              {m.kaiha}は、議員ごとではなく会派でまとめて交付を受けています。<strong>下の金額は会派全体（5人分）のもので、{m.name}議員1人の金額ではありません。</strong>
            </p>
          )}
          {missingYears.length > 0 && (
            <p className="mb-4 text-[15px]">
              {missingYears.join('、')}は、市議会のサイトに収支報告書が載っていません。市議会の説明では、交付を申請していない議員の分は掲載されません。
            </p>
          )}
          {m.expenses.length === 0 ? (
            <p className="text-ink-sub">令和5〜7年度のどの年度にも、市議会のサイトに収支報告書が載っていません。市議会の説明では、交付を申請していない議員の分は掲載されません。</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-[15px]">
                <thead>
                  <tr className="border-y border-ink">
                    <th scope="col" className={TH}>年度</th>
                    <th scope="col" className={`${TH} text-right`}>交付額</th>
                    <th scope="col" className={`${TH} text-right`}>支出額</th>
                    <th scope="col" className={`${TH} whitespace-nowrap text-right`}>残額</th>
                    <th scope="col" className={`${TH} min-w-[280px]`}>主な支出</th>
                  </tr>
                </thead>
                <tbody>
                  {m.expenses.map((e) => (
                    <tr key={e.year} className="border-b border-line">
                      <th scope="row" className={`${TD} text-left font-normal whitespace-nowrap`}>
                        <a href={e.source} {...ext} className="link">
                          {e.year}
                        </a>
                        {e.unit === '会派' && <span className="block text-sm text-ink-sub">会派全体の額</span>}
                      </th>
                      <td className={`${TD} text-right tabular-nums whitespace-nowrap`}>{yen(e.granted)}</td>
                      <td className={`${TD} text-right tabular-nums whitespace-nowrap`}>{yen(e.spent)}</td>
                      <td className={`${TD} text-right tabular-nums whitespace-nowrap`}>{yen(e.remaining)}</td>
                      <td className={`${TD} text-sm text-ink-sub`}>{e.breakdown.replaceAll(';', '、')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        {hasActivities && (
          <Section accent="coral" id="activities" title="主な活動・報道" note="議員本人の発信と報道をもとにしています。">
            {p.activities.length > 0 && <CitedList items={p.activities} sources={p.sources} />}
            {p.news.length > 0 && (
              <>
                <h3 className="mt-8 mb-3 text-xl font-bold">報道・話題</h3>
                <CitedList items={p.news} sources={p.sources} />
              </>
            )}
          </Section>
        )}

        <Section accent="sea" id="sources" title="出典" note={`取得日：${councilMeta.updatedAt}`}>
          <ol className="space-y-1.5 text-sm">
            {p.sources.map((s) => (
              <li key={s.n} id={`source-${s.n}`} className="break-all">
                [{s.n}]{' '}
                {s.url ? (
                  <a href={s.url} {...ext} className="link">
                    {s.label || s.url}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ol>
        </Section>

        <p className="border-t border-line pt-6">
          <Link href="/members" className="link">
            議員一覧に戻る
          </Link>
        </p>
      </div>
    </CouncilShell>
  );
}

function VoteList({ title, list, empty, open }: { title: string; list: MemberVote[]; empty: string; open?: boolean }) {
  return (
    <details open={open} className="mt-6 border-t border-line">
      <summary className="cursor-pointer py-3 text-lg font-bold">{title}</summary>
      {list.length === 0 ? (
        <p className="pb-3 text-ink-sub">{empty}</p>
      ) : (
        <ul className="border-t border-line-weak">
          {list.map((v) => {
            const it = voteItems[v.item];
            return (
              <li key={v.item} className="flex items-start gap-3 border-b border-line-weak py-3">
                <VoteTag vote={v.vote} />
                <div className="min-w-0">
                  <Link href={`/votes/${it.slug}`} className="link break-words">
                    {it.title}
                  </Link>
                  <p className="text-sm text-ink-sub">
                    {it.session}、{it.kind}
                    {it.no}、{it.date.replaceAll('-', '/')}、{it.result}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </details>
  );
}
