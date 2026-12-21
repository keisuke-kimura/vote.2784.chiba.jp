import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader } from '@/components/council/ui';
import BillList from '@/components/council/BillList';
import { bills, toBillSummary } from '@/data/council/bills';

export const metadata: Metadata = seo(
  '議案ごとの賛否 - 船橋市議会議員選挙 2027',
  `今任期の船橋市議会で全会一致で可決・採択されなかった議案・陳情・意見書など${bills.length}件について、どの会派・議員が賛成し、反対したかを確認できます。`,
);

const KINDS = [
  { name: '議案', note: '市長が提出する条例・予算など' },
  { name: '発議案', note: '議員が提出する意見書・条例など' },
  { name: '陳情', note: '市民・団体からの陳情' },
  { name: '請願', note: '議員の紹介による市民・団体からの請願' },
  { name: '認定', note: '決算の認定' },
  { name: '諮問', note: '市長から議会への諮問' },
];

export default function CouncilVotesPage() {
  const list = [...bills].reverse().map(toBillSummary);
  const sessions = [...new Set(list.map((b) => b.session))];
  const kinds = KINDS.filter((k) => list.some((b) => b.kind === k.name));
  const total = bills.length;
  return (
    <CouncilShell current="votes" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '議案ごとの賛否' }]}>
      <PageHeader
        title="議案ごとの賛否"
        lead={
          <>
            <p>
              今任期（2023年5月〜）の本会議で、全会一致での可決・採択にならなかった{total}件を、新しい順に並べています。件名を選ぶと、会派ごと・議員ごとの賛否を確認できます。
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              <li>全会一致で可決・採択された案件は、議員ごとの賛否を整理していないため載せていません。全員が採択に反対した陳情は載せています。</li>
              <li>陳情・請願の「賛成」は採択に賛成、「反対」は採択に反対したという意味です。</li>
              <li>件名は議会の公表どおりです。陳情・意見書の件名には、提出者の表現がそのまま含まれます。</li>
              <li>令和8年第4回定例会（2026年12月18日の議決分まで）を反映しています。12月18日の議決分は、議員ごとの賛否の PDF がまだ公開されていないため、議決結果ページの記載から割り出しています。</li>
            </ul>
          </>
        }
      />
      <div className={CONTAINER}>
        <BillList bills={list} sessions={sessions} kinds={kinds} />
      </div>
    </CouncilShell>
  );
}
