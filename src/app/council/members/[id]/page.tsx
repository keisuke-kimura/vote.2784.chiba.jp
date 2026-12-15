import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, MessageSquare, Vote as VoteIcon, Wallet, BookOpen, Target, Newspaper, Flag, Info } from 'lucide-react';
import CouncilShell from '@/components/council/CouncilShell';
import { CitedList } from '@/components/council/CitedText';
import { ageAt2027, councilMembers, councilMeta, getMember, kaihaColor, voteItems } from '@/data/council';

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return councilMembers.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const m = getMember(id);
  if (!m) return {};
  return {
    title: `${m.name}（${m.kaiha}）- 船橋市議会議員 | 船橋市議会議員選挙 2027`,
    description: `船橋市議会議員 ${m.name}（${m.kaiha}・${m.term}期）の経歴、一般質問、議決での投票、政務活動費をまとめています。`,
  };
}

function sessionLabel(s: string) {
  const m = s.match(/^R(\d+)-(\d+)$/);
  return m ? `令和${m[1]}年第${m[2]}回定例会` : s;
}

const yen = (n: number | null) => (n == null ? '—' : `${n.toLocaleString('ja-JP')}円`);

function Section({ id, icon, title, note, children }: { id: string; icon: React.ReactNode; title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 scroll-mt-24">
      <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900">
        {icon}
        {title}
      </h3>
      {note && <div className="text-xs text-gray-500 mt-1 leading-relaxed">{note}</div>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3 sm:p-4">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{value}</dd>
      {sub && <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{sub}</p>}
    </div>
  );
}

export default async function CouncilMemberPage({ params }: PageProps) {
  const { id } = await params;
  const m = getMember(id);
  if (!m) notFound();

  const p = m.profile;
  const gq = m.generalQuestions;
  const asked = gq.list.filter((q) => !q.cancelled);
  const totalGranted = m.expenses.reduce((s, e) => s + (e.granted ?? 0), 0);
  const totalSpent = m.expenses.reduce((s, e) => s + (e.spent ?? 0), 0);
  const age = ageAt2027(m.birthYear);
  const officialSite = m.website;
  const links = p.links.filter((l) => l.url !== officialSite);
  const differing = m.votes.list.filter((v) => v.differs);
  const againstMayor = m.votes.list.filter((v) => v.vote === '反対' && ['議案', '認定', '諮問'].includes(voteItems[v.item].kind));

  return (
    <CouncilShell title={m.name} subtitle="船橋市議会議員 現職" backHref="/council/members" backLabel="一覧">
      {/* プロフィール */}
      <section className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row gap-6">
            {m.photo && (
              <Image
                src={m.photo}
                alt={`${m.name}議員の写真`}
                width={160}
                height={200}
                priority
                className="w-32 h-40 sm:w-40 sm:h-50 object-cover rounded-2xl bg-white shadow-sm"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm text-gray-600">{p.kana}</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">{m.name}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className={`text-sm px-3 py-1 rounded-full border ${kaihaColor(m.kaiha)}`}>
                  {m.kaiha}
                  {m.kaihaRep && '（会派代表）'}
                </span>
                <span className="text-sm px-3 py-1 rounded-full bg-white border border-gray-200 text-gray-700">{m.term}期</span>
                {m.birthYear && (
                  <span className="text-sm px-3 py-1 rounded-full bg-white border border-gray-200 text-gray-700">
                    {m.birthYear}年生（選挙時 {age! - 1}〜{age}歳）
                  </span>
                )}
                {m.role && <span className="text-sm px-3 py-1 rounded-full bg-gray-900 text-white">{m.role}</span>}
              </div>
              <p className="text-sm text-gray-600 mt-3">
                所属委員会など（議会名簿の表記）：{m.committees || '—'}
              </p>
              {(officialSite || links.length > 0) && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {officialSite && (
                    <a href={officialSite} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
                      公式サイト <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50">
                      {l.label} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 2027年の動き */}
          <div className="mt-6 bg-white/80 border border-gray-200 rounded-xl p-4 flex items-start gap-3">
            <Flag className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-gray-900">2027年の選挙：{m.status2027.status === '不明' ? '動向不明' : m.status2027.status}</p>
              <p className="text-gray-600 mt-0.5">
                {m.status2027.basis}
                {m.status2027.source && (
                  <>
                    {' '}
                    <a href={m.status2027.source} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      出典
                    </a>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* 数字で見る */}
        <section aria-label="数字で見る">
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Stat label="一般質問をした会期" value={<>{gq.count ?? '—'}<span className="text-sm font-normal text-gray-500"> / {gq.sessions ?? councilMeta.sessionsInTerm}</span></>} sub="今任期の定例会（R5-2〜R8-4）" />
            <Stat label="市長提出議案等への反対" value={<>{m.votes.againstMayor ?? '—'}<span className="text-sm font-normal text-gray-500">件</span></>} sub="議案・認定・諮問" />
            <Stat label="会派と異なる投票" value={<>{m.votes.differs ?? '—'}<span className="text-sm font-normal text-gray-500">件</span></>} sub="全会一致でない議決のうち" />
            <Stat label="政務活動費の支出" value={totalGranted ? `${Math.round((totalSpent / totalGranted) * 100)}%` : '—'} sub={totalGranted ? `交付 ${yen(totalGranted)} のうち（R5〜R7年度）` : '掲載なし'} />
          </dl>
          {gq.note && <p className="text-xs text-gray-500 mt-2">※ {gq.note}</p>}
        </section>

        {/* 目次 */}
        <nav className="flex flex-wrap gap-2 text-sm" aria-label="ページ内リンク">
          {[
            ['career', '経歴'],
            ['policies', '掲げる政策'],
            ['questions', '一般質問'],
            ['votes', '議決での投票'],
            ['expenses', '政務活動費'],
            ...(p.activities.length > 0 || p.news.length > 0 ? [['activities', '活動・報道']] : []),
            ['sources', '出典'],
          ].map(([href, label]) => (
            <a key={href} href={`#${href}`} className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-50">
              {label}
            </a>
          ))}
        </nav>

        <Section id="career" icon={<BookOpen className="w-5 h-5 text-blue-600" />} title="経歴・選挙">
          {m.election && (
            <div className="mb-4 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-gray-800">
              <p className="font-semibold">{m.election.label}</p>
              <p className="mt-1">
                {m.election.party && <>{m.election.party}・</>}
                {m.election.status && <>{m.election.status}・</>}
                得票 {Number(m.election.votes).toLocaleString('ja-JP', { maximumFractionDigits: 3 })}票
                {m.election.rank && <>（{m.election.rank}位）</>}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                党派は選挙時の届出・選挙公報の表記で、現在の所属とは異なる場合があります。得票の小数は按分票によるものです。
              </p>
            </div>
          )}
          <CitedList items={p.career} sources={p.sources} />
        </Section>

        <Section
          id="policies"
          icon={<Target className="w-5 h-5 text-purple-600" />}
          title="本人が掲げる政策・注力分野"
          note="議員本人のサイト・選挙公報などでの主張を要約したものです。実績や効果を当サイトが検証したものではありません。"
        >
          <CitedList items={p.policies} sources={p.sources} empty="本人のサイト・選挙公報などから整理できる政策の情報はまだありません。" />
        </Section>

        <Section
          id="questions"
          icon={<MessageSquare className="w-5 h-5 text-emerald-600" />}
          title={`一般質問（${asked.length}回）`}
          note={<>一般質問主意通告書に記載された大項目です（実際の質疑の内容は会議録でご確認ください）。{gq.themes && gq.themes !== '—' && <>主なテーマ：{gq.themes}（キーワードによる機械的な分類）</>}</>}
        >
          {gq.list.length === 0 ? (
            <p className="text-sm text-gray-500">今任期の一般質問はありません。</p>
          ) : (
            <ol className="relative border-l-2 border-gray-100 ml-2 space-y-5">
              {gq.list.map((q) => (
                <li key={q.session + q.date} className="pl-5 relative">
                  <span className={`absolute -left-[7px] top-1.5 w-3 h-3 rounded-full ${q.cancelled ? 'bg-gray-300' : 'bg-emerald-500'}`} />
                  <p className="text-sm font-semibold text-gray-900">
                    {sessionLabel(q.session)}
                    <span className="font-normal text-gray-500 ml-2">
                      {q.date}
                      {q.minutes && `・${q.minutes}`}
                    </span>
                    {q.cancelled && <span className="ml-2 text-xs text-gray-500">（取りやめ）</span>}
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {q.topics.map((t, i) => (
                      <li key={i} className="text-xs sm:text-sm bg-gray-50 border border-gray-100 rounded-lg px-2 py-1 text-gray-700">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <a href={q.source} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1 inline-block">
                    通告書（船橋市議会）
                  </a>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <Section
          id="votes"
          icon={<VoteIcon className="w-5 h-5 text-rose-600" />}
          title="議決での投票"
          note="今任期（2023年5月〜2026年11月24日）の、全会一致で可決・採択されなかった議決が対象です。開会中の令和8年第4回定例会は、11月24日の議決分のみ反映しています。請願・陳情への「反対」は採択に反対したことを意味します。"
        >
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <Stat label="対象の議決" value={m.votes.target ?? '—'} />
            <Stat label="市長提出議案等に反対" value={m.votes.againstMayor ?? '—'} />
            <Stat label="議員提出議案に反対" value={m.votes.againstMotion ?? '—'} />
            <Stat label="請願・陳情の採択に反対" value={m.votes.againstPetition ?? '—'} />
          </dl>

          <VoteList title={`会派と異なる投票（${differing.length}件）`} list={differing} empty="会派と異なる投票はありません。" open />
          <VoteList title={`市長提出議案・認定・諮問への反対（${againstMayor.length}件）`} list={againstMayor} empty="反対した議案等はありません。" />
        </Section>

        <Section
          id="expenses"
          icon={<Wallet className="w-5 h-5 text-amber-600" />}
          title="政務活動費"
          note="収支報告書（手書きのスキャン画像）を読み取ったもので、読み誤りの可能性があります。正確な金額は原本をご確認ください。"
        >
          {m.expenses.length === 0 ? (
            <p className="text-sm text-gray-600">収支報告書の掲載はありません（交付申請をしていない場合は掲載されません）。</p>
          ) : (
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="py-2 px-1 font-medium">年度</th>
                    <th className="py-2 px-1 font-medium text-right">交付額</th>
                    <th className="py-2 px-1 font-medium text-right">支出額</th>
                    <th className="py-2 px-1 font-medium text-right">残額</th>
                    <th className="py-2 px-1 font-medium">主な支出</th>
                  </tr>
                </thead>
                <tbody>
                  {m.expenses.map((e) => (
                    <tr key={e.year} className="border-b border-gray-50 align-top">
                      <td className="py-2 px-1 whitespace-nowrap">
                        <a href={e.source} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {e.year}
                        </a>
                        {e.unit === '会派' && <span className="block text-xs text-gray-500">会派として交付</span>}
                      </td>
                      <td className="py-2 px-1 text-right whitespace-nowrap">{yen(e.granted)}</td>
                      <td className="py-2 px-1 text-right whitespace-nowrap">{yen(e.spent)}</td>
                      <td className="py-2 px-1 text-right whitespace-nowrap">{yen(e.remaining)}</td>
                      <td className="py-2 px-1 text-xs text-gray-600">{e.breakdown.replaceAll(';', '、')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        {(p.activities.length > 0 || p.news.length > 0) && (
        <Section id="activities" icon={<Newspaper className="w-5 h-5 text-sky-600" />} title="主な活動・報道" note="議員本人の発信と報道をもとにしています。">
            {p.activities.length > 0 && <CitedList items={p.activities} sources={p.sources} />}
            {p.news.length > 0 && (
              <div className="mt-5 pt-5 border-t border-gray-100">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">報道・話題</h4>
                <CitedList items={p.news} sources={p.sources} />
              </div>
            )}
          </Section>
        )}

        <Section id="sources" icon={<Info className="w-5 h-5 text-gray-500" />} title="出典" note={`取得日：${councilMeta.updatedAt}`}>
          <ol className="space-y-1.5 text-xs text-gray-600">
            {p.sources.map((s) => (
              <li key={s.n} id={`source-${s.n}`} className="break-all">
                [{s.n}]{' '}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {s.label || s.url}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ol>
        </Section>

        <p className="text-center">
          <Link href="/council/members" className="text-sm text-blue-600 hover:underline">
            ← 議員一覧に戻る
          </Link>
        </p>
      </div>
    </CouncilShell>
  );
}

function VoteList({ title, list, empty, open }: { title: string; list: { item: number; vote: string; differs: boolean }[]; empty: string; open?: boolean }) {
  return (
    <details open={open} className="group border border-gray-100 rounded-xl mb-3">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 rounded-xl">{title}</summary>
      <div className="px-4 pb-4">
        {list.length === 0 ? (
          <p className="text-sm text-gray-500">{empty}</p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {list.map((v) => {
              const it = voteItems[v.item];
              return (
                <li key={v.item} className="py-2.5 flex gap-3 items-start">
                  <span
                    className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded mt-0.5 ${
                      v.vote === '賛成' ? 'bg-blue-50 text-blue-700' : v.vote === '反対' ? 'bg-rose-50 text-rose-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {v.vote}
                  </span>
                  <div className="min-w-0 text-sm">
                    <Link href={`/council/votes/${it.slug}`} className="text-gray-900 hover:text-blue-700 hover:underline break-words">
                      {it.title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {it.session}・{it.kind}{it.no}・{it.date}・結果：{it.result}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </details>
  );
}
