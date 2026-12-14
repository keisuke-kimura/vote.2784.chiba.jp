import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import CouncilShell from '@/components/council/CouncilShell';
import { councilMeta, kaihaColor } from '@/data/council';
import { bills, getBill, isPassed, kaihaLabel } from '@/data/council/bills';
import type { BillVote } from '@/types/council';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return bills.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const b = getBill((await params).slug);
  if (!b) return {};
  return {
    title: `${b.title}（${b.kind}${b.no}）の賛否 - 船橋市議会議員選挙 2027`,
    description: `${b.session}の${b.kind}${b.no}「${b.title}」は${b.result}（賛成${b.yesCount}・反対${b.noCount}）。会派・議員ごとの賛否を掲載しています。`,
  };
}

const VOTE_STYLE: Record<string, string> = {
  賛成: 'bg-blue-50 text-blue-700 border-blue-100',
  反対: 'bg-rose-50 text-rose-700 border-rose-100',
};

function voteShort(v: string) {
  return v === '議長（表決権なし）' ? '議長' : v;
}

export default async function BillPage({ params }: Params) {
  const b = getBill((await params).slug);
  if (!b) notFound();

  const passed = isPassed(b.result);
  const total = b.yesCount + b.noCount;
  const order = councilMeta.kaiha.map((k) => k.name);
  const groups = new Map<string, BillVote[]>();
  for (const v of b.votes) {
    if (!groups.has(v.kaiha)) groups.set(v.kaiha, []);
    groups.get(v.kaiha)!.push(v);
  }
  const groupList = [...groups.entries()].sort(
    ([a], [c]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(c) + 1 || 99),
  );
  const others = b.votes.filter((v) => v.vote !== '賛成' && v.vote !== '反対');
  const idx = bills.findIndex((x) => x.slug === b.slug);
  const prev = bills[idx - 1];
  const next = bills[idx + 1];

  return (
    <CouncilShell title="議案ごとの賛否" subtitle="船橋市議会議員選挙 2027" backHref="/council/votes" backLabel="一覧">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
          <p className="text-sm text-gray-500">
            {b.session}・{b.kind}
            {b.no}・{b.date.replaceAll('-', '/')} 議決
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-2 leading-snug break-words">{b.title}</h2>
          {b.submitter && <p className="text-sm text-gray-600 mt-3 break-words">{b.submitter.replace(/:/g, '：')}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span
              className={`text-base font-bold px-3 py-1 rounded-lg ${passed ? 'bg-blue-600 text-white' : 'bg-rose-600 text-white'}`}
            >
              {b.result}
            </span>
            <span className="text-sm text-gray-700">
              賛成 <span className="font-bold text-blue-700">{b.yesCount}</span>・反対{' '}
              <span className="font-bold text-rose-700">{b.noCount}</span>
              {others.length > 0 && <span className="text-gray-500">（ほか {others.map((v) => `${v.name}：${voteShort(v.vote)}`).join('、')}）</span>}
            </span>
          </div>
          {(b.kind === '陳情' || b.kind === '請願') && (
            <p className="text-xs text-gray-500 mt-2">{b.kind}の「賛成」は採択に賛成、「反対」は採択に反対したことを意味します。</p>
          )}
          <div className="flex h-3 rounded-full overflow-hidden bg-gray-100 mt-3" role="img" aria-label={`賛成${b.yesCount}、反対${b.noCount}`}>
            <div className="bg-blue-500" style={{ width: `${total ? (b.yesCount / total) * 100 : 0}%` }} />
            <div className="bg-rose-500" style={{ width: `${total ? (b.noCount / total) * 100 : 0}%` }} />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 text-sm">
            <div className="bg-blue-50/60 rounded-xl p-3">
              <dt className="text-xs font-semibold text-blue-700">賛成した会派・議員</dt>
              <dd className="text-gray-800 mt-1 break-words">{b.yesKaiha.map(kaihaLabel).join('、') || 'なし'}</dd>
            </div>
            <div className="bg-rose-50/60 rounded-xl p-3">
              <dt className="text-xs font-semibold text-rose-700">反対した会派・議員</dt>
              <dd className="text-gray-800 mt-1 break-words">{b.noKaiha.map(kaihaLabel).join('、') || 'なし'}</dd>
            </div>
          </dl>
          <p className="text-xs text-gray-500 mt-2">会派単位の態度です。会派内で賛否が分かれた場合は、下の議員別一覧に「会派と異なる」と表示しています。</p>
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
          <h3 className="font-bold text-gray-900">議員ごとの賛否</h3>
          <p className="text-xs text-gray-500 mt-1">会派は議決した当時のものです。</p>
          <div className="mt-4 space-y-4">
            {groupList.map(([kaiha, vs]) => (
              <div key={kaiha}>
                <p className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${kaihaColor(kaiha)}`}>{kaiha}</span>
                  <span className="text-xs text-gray-500">{vs.length}名</span>
                </p>
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {vs.map((v) => {
                    const body = (
                      <>
                        <span className="text-sm text-gray-900 truncate">{v.name}</span>
                        <span
                          className={`ml-auto shrink-0 text-xs font-semibold px-1.5 py-0.5 rounded border ${
                            VOTE_STYLE[v.vote] ?? 'bg-gray-50 text-gray-600 border-gray-200'
                          }`}
                        >
                          {voteShort(v.vote)}
                        </span>
                      </>
                    );
                    return (
                      <li key={v.name} className={v.differs ? 'ring-2 ring-amber-300 rounded-lg' : ''}>
                        {v.id ? (
                          <Link
                            href={`/council/members/${v.id}`}
                            className="flex items-center gap-2 border border-gray-100 rounded-lg px-2.5 py-2 hover:border-blue-300 hover:bg-blue-50/40"
                          >
                            {body}
                          </Link>
                        ) : (
                          <div className="flex items-center gap-2 border border-gray-100 rounded-lg px-2.5 py-2" title="現在は議員ではありません">
                            {body}
                          </div>
                        )}
                        {v.differs && <p className="text-[11px] text-amber-700 px-2.5 pb-1">会派と異なる</p>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          {b.votes.some((v) => !v.id) && (
            <p className="text-xs text-gray-500 mt-4">リンクのない議員は、任期途中で議員でなくなった方です。</p>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
          <h3 className="font-bold text-gray-900">出典</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={b.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                船橋市議会「議決結果」 <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </li>
            {b.pdf && (
              <li>
                <a href={b.pdf} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                  船橋市議会「各議員の賛否」（PDF） <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            )}
          </ul>
          <p className="text-xs text-gray-500 mt-3 leading-relaxed">
            議員ごとの賛否は、PDF の表をプログラムで読み取ったものです。議決結果ページの会派別の記載とすべて照合済みですが、正確な情報は原典をご確認ください。
          </p>
        </section>

        <nav className="grid grid-cols-2 gap-3 text-sm">
          {prev ? (
            <Link href={`/council/votes/${prev.slug}`} className="bg-white border border-gray-200 rounded-xl p-3 hover:border-blue-300 min-w-0">
              <span className="text-xs text-gray-500">← 前の案件</span>
              <span className="block text-gray-900 truncate">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/council/votes/${next.slug}`} className="bg-white border border-gray-200 rounded-xl p-3 hover:border-blue-300 text-right min-w-0">
              <span className="text-xs text-gray-500">次の案件 →</span>
              <span className="block text-gray-900 truncate">{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </CouncilShell>
  );
}
