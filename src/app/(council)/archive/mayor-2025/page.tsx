import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section, ext } from '@/components/council/ui';

export const metadata: Metadata = seo(
  '2025年 船橋市長選挙の結果 - アーカイブ',
  '2025年6月22日に行われた船橋市長選挙と船橋市議会議員補欠選挙の結果です。',
);

// 出典: 船橋市選挙管理委員会「令和7年船橋市長選挙及び船橋市議会議員補欠選挙 開票結果」「投開票結果」
const RESULT_URL = 'https://www.city.funabashi.lg.jp/shisei/senkyo/007/p137784.html';
const TURNOUT_URL = 'https://www.city.funabashi.lg.jp/shisei/senkyo/007/p137783.html';

// candidateId は選挙期間中のページ（/archive/mayor-2025/candidates/[id]）の候補者番号
const MAYOR: { name: string; votes: number; candidateId: number; elected?: boolean }[] = [
  { name: 'まつど 徹', votes: 88803, candidateId: 1, elected: true },
  { name: 'つまがり 俊明', votes: 41438, candidateId: 2 },
  { name: '江川 あつこ', votes: 22810, candidateId: 3 },
  { name: '鈴木 ひろ子', votes: 21946, candidateId: 5 },
  { name: '高橋 ひろし', votes: 3892, candidateId: 4 },
];

// memberId は現職議員ページの番号（補選の当選者）
const BY_ELECTION: { name: string; votes: number; memberId?: string }[] = [
  { name: '大沢 たかのり', votes: 31124, memberId: 'm01' },
  { name: '坂井 ようすけ', votes: 23976 },
  { name: '林 しょうた', votes: 23408 },
  { name: '左近 りょう', votes: 22904 },
  { name: '大谷 みつこ', votes: 22097 },
  { name: '小川 まなぶ', votes: 19828 },
  { name: '増田 こういち', votes: 9023 },
  { name: '藤澤 将和', votes: 4449 },
  { name: '宗 寿人', votes: 3848 },
];

const fmt = (n: number) => n.toLocaleString('ja-JP');

function ResultTable({
  caption,
  rows,
}: {
  caption: string;
  rows: { name: React.ReactNode; votes: number; elected?: boolean }[];
}) {
  const total = rows.reduce((s, r) => s + r.votes, 0);
  const max = Math.max(...rows.map((r) => r.votes));
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b-2 border-ink text-sm text-ink-sub">
          <th scope="col" className="w-12 py-2 pr-2 font-bold">順位</th>
          <th scope="col" className="py-2 pr-4 font-bold">候補者</th>
          <th scope="col" className="py-2 pr-4 text-right font-bold">得票数</th>
          <th scope="col" className="hidden w-[40%] py-2 font-bold sm:table-cell">得票の割合</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const share = (r.votes / total) * 100;
          return (
            <tr key={i} className="border-b border-line align-top">
              <td className="py-3 pr-2 tabular-nums">{i + 1}</td>
              <td className="py-3 pr-4">
                <span className="font-bold">{r.name}</span>
                {r.elected && (
                  <span className="ml-2 inline-block rounded border border-ink px-1.5 text-xs font-bold leading-6">当選</span>
                )}
              </td>
              <td className="py-3 pr-4 text-right tabular-nums">
                {fmt(r.votes)}票
                <span className="block text-sm text-ink-sub sm:hidden">{share.toFixed(1)}%</span>
              </td>
              <td className="hidden py-3 sm:table-cell">
                <span className="flex items-center gap-3">
                  <span className="h-3 flex-1 bg-line-weak" aria-hidden="true">
                    <span className={`block h-3 ${r.elected ? 'bg-key' : 'bg-ink-sub'}`} style={{ width: `${(r.votes / max) * 100}%` }} />
                  </span>
                  <span className="w-14 text-right text-sm tabular-nums">{share.toFixed(1)}%</span>
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function Mayor2025ArchivePage() {
  return (
    <CouncilShell breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '2025年 船橋市長選挙の結果' }]}>
      <PageHeader
        title="2025年 船橋市長選挙の結果"
        lead="2025年6月22日（日）に行われた船橋市長選挙では、現職のまつど徹さんが4期目の当選をしました。同じ日に船橋市議会議員の補欠選挙（欠員1）もありました。"
      >
        <dl className="mt-6 grid max-w-[40em] grid-cols-[7em_1fr] border-t border-line text-base">
          <dt className="border-b border-line py-3 text-sm text-ink-sub">投票日</dt>
          <dd className="border-b border-line py-3">2025年6月22日（日）</dd>
          <dt className="border-b border-line py-3 text-sm text-ink-sub">投票率</dt>
          <dd className="border-b border-line py-3">
            <span className="font-bold">34.27%</span>
            <span className="ml-2 text-sm text-ink-sub">
              （投票者 {fmt(180731)}人／選挙人名簿 {fmt(527308)}人）
            </span>
          </dd>
        </dl>
      </PageHeader>

      <div className={CONTAINER}>
        <Section accent="sea"
          title="市長選挙"
          note="得票の割合は、5人の得票の合計に対する割合です。候補者名を押すと、選挙期間中に公開していた候補者ページを開きます。"
        >
          <ResultTable
            caption="2025年 船橋市長選挙の開票結果"
            rows={MAYOR.map((c) => ({
              name: (
                <Link href={`/archive/mayor-2025/candidates/${c.candidateId}`} className="link">
                  {c.name}
                </Link>
              ),
              votes: c.votes,
              elected: c.elected,
            }))}
          />
        </Section>

        <Section accent="coral"
          title="市議会議員補欠選挙（欠員1）"
          note="当選した大沢たかのりさんは、いまの市議会議員の一人です。"
        >
          <ResultTable
            caption="2025年 船橋市議会議員補欠選挙の開票結果"
            rows={BY_ELECTION.map((c, i) => ({
              name: c.memberId ? (
                <Link href={`/members/${c.memberId}`} className="link">
                  {c.name}
                </Link>
              ) : (
                c.name
              ),
              votes: c.votes,
              elected: i === 0,
            }))}
          />
        </Section>

        <Section accent="leaf" title="選挙期間中のページ" note="当時の内容のまま残しています。候補者の政策は選挙時点のものです。">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <Link href="/archive/mayor-2025/campaign" className="link">
                候補者の政策比較・街頭演説の予定
              </Link>
            </li>
            <li>
              <Link href="/archive/mayor-2025/history" className="link">
                過去の市長選挙（2013年・2017年・2021年）の結果
              </Link>
            </li>
            <li>
              <Link href="/archive/mayor-2025/early-voting" className="link">
                期日前投票所の案内（2025年当時）
              </Link>
            </li>
          </ul>
        </Section>

        <Section accent="sun" title="出典">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <a href={RESULT_URL} {...ext} className="link">
                船橋市選挙管理委員会「令和7年船橋市長選挙及び船橋市議会議員補欠選挙 開票結果」（外部サイト）
              </a>
            </li>
            <li>
              <a href={TURNOUT_URL} {...ext} className="link">
                船橋市選挙管理委員会「令和7年船橋市長選挙及び船橋市議会議員補欠選挙 投開票結果」（外部サイト）
              </a>
            </li>
          </ul>
        </Section>
      </div>
    </CouncilShell>
  );
}
