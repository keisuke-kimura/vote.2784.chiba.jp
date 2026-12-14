import type { Metadata } from 'next';
import CouncilShell from '@/components/council/CouncilShell';
import BillList from '@/components/council/BillList';
import { bills, toBillSummary } from '@/data/council/bills';

export const metadata: Metadata = {
  title: '議案ごとの賛否 - 船橋市議会議員選挙 2027',
  description: '今任期の船橋市議会で全会一致にならなかった議案・陳情・意見書など371件について、どの会派・議員が賛成し、反対したかを確認できます。',
};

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
    <CouncilShell title="議案ごとの賛否" subtitle="船橋市議会議員選挙 2027" backHref="/council" backLabel="トップ">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">議案ごとの賛否</h2>
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            今任期（2023年5月〜）の本会議で、全会一致での可決・採択にならなかった{total}件を新しい順に並べています。
            案件を選ぶと、会派ごと・議員ごとの賛否を確認できます。
          </p>
          <ul className="text-xs text-gray-500 mt-3 space-y-1 leading-relaxed list-disc pl-4">
            <li>全会一致で可決・採択された案件は、議員別の賛否を整理していないため掲載していません（全員が採択に反対した陳情は掲載しています）。</li>
            <li>陳情・請願の「賛成」は採択に賛成、「反対」は採択に反対したことを意味します。</li>
            <li>件名は議会の公表どおりです（陳情・意見書の件名には、提出者の表現がそのまま含まれます）。内容は各案件の出典からご確認ください。</li>
            <li>令和8年第4回定例会（開会中）は、2026年11月24日の議決分までを反映しています。</li>
          </ul>
        </div>
        <BillList bills={list} sessions={sessions} kinds={kinds} />
      </div>
    </CouncilShell>
  );
}
