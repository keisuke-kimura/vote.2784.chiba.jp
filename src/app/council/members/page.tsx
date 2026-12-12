import type { Metadata } from 'next';
import CouncilShell from '@/components/council/CouncilShell';
import MemberList from '@/components/council/MemberList';
import { councilMembers, councilMeta, kaihaColor, toSummary } from '@/data/council';

export const metadata: Metadata = {
  title: '現職議員一覧 - 船橋市議会議員選挙 2027',
  description: '船橋市議会の現職議員49名の会派・期数・一般質問の回数・議決での投票などを一覧で確認できます。',
};

export default function CouncilMembersPage() {
  const kaihaOrder = councilMeta.kaiha.map((k) => k.name);
  const kaihaColors = Object.fromEntries(kaihaOrder.map((k) => [k, kaihaColor(k)]));
  return (
    <CouncilShell title="現職議員一覧" subtitle="船橋市議会議員選挙 2027" backHref="/council" backLabel="トップ">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">現職の船橋市議会議員</h2>
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            定数{councilMeta.seats}・現員{councilMeta.current}名（{councilMeta.updatedAt}時点）。
            一般質問の回数は今任期の定例会{councilMeta.sessionsInTerm}会期のうち質問した会期の数です。
            議長・副議長は在任中に一般質問を行わないため、回数が少なくなります。
          </p>
        </div>
        <MemberList
          members={councilMembers.map(toSummary)}
          kaihaOrder={kaihaOrder}
          kaihaColors={kaihaColors}
          sessionsInTerm={councilMeta.sessionsInTerm}
        />
      </div>
    </CouncilShell>
  );
}
