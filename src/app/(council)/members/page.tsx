import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import MemberList from '@/components/council/MemberList';
import { themes } from '@/data/council/themes';
import { PageHeader } from '@/components/council/ui';
import { councilMembers, councilMeta, toSummary } from '@/data/council';

export const metadata: Metadata = seo(
  '議員一覧 - 船橋市議会議員選挙 2027',
  '船橋市議会の現職議員49人の会派・期数・一般質問の回数・議決での投票などを一覧で確認できます。',
);

export default function CouncilMembersPage() {
  return (
    <CouncilShell current="members" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '議員一覧' }]}>
      <PageHeader
        title="議員一覧"
        lead={
          <>
            <p>
              定数{councilMeta.seats}、いまの議員は{councilMeta.current}人です<span className="whitespace-nowrap">（{councilMeta.updatedAt}時点）</span>。
            </p>
            <p className="mt-2 text-sm">
              「一般質問」は、今任期の定例会{councilMeta.sessionsInTerm}会期のうち一般質問をした会期の数です。議長・副議長は在任中に一般質問をしないため、少なくなります。
              「2027年の選挙」は、本人や政党が立候補を公表している場合だけ載せています。
            </p>
          </>
        }
      />
      <div className={CONTAINER}>
        <MemberList
          members={councilMembers.map(toSummary)}
          kaihaOrder={councilMeta.kaiha.map((k) => k.name)}
          sessionsInTerm={councilMeta.sessionsInTerm}
          themeOptions={themes.map((t) => ({
            slug: t.slug,
            name: t.name,
            counts: Object.fromEntries(t.members.map((x) => [x.id, x.count])),
          }))}
        />
      </div>
    </CouncilShell>
  );
}
