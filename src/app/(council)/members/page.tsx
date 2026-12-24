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
              定数{councilMeta.seats}、いまの議員は{councilMeta.current}人です（{councilMeta.updatedAt}時点）。
            </p>
            <p className="mt-2 text-sm">
              「一般質問」は、今任期の定例会{councilMeta.sessionsInTerm}会期のうち一般質問をした会期の数です（2025年の補欠選挙で議員になった人は、在任中の会期のうちの数）。議長・副議長は在任中に一般質問をしないため、少なくなります。「2027年の選挙」の「表明なし」は、{councilMeta.statusCheckedAt}に調べた時点で、立候補するともしないとも、本人や政党の表明が見つからなかったという意味です。立候補しないという意味ではありません。「確認中」は、手がかりはあるものの確かめきれていない人で、理由と出典を議員ページに書いています。12月22日には、Xのアカウントが分かっている議員の投稿も、キーワードで検索しました。InstagramやFacebookは調べていないので、見落としがあるかもしれません。
            </p>
          </>
        }
      />
      <div className={CONTAINER}>
        <MemberList
          members={councilMembers.map(toSummary)}
          kaihaOrder={councilMeta.kaiha.map((k) => k.name)}
          sessionsInTerm={councilMeta.sessionsInTerm}
          statusCheckedAt={councilMeta.statusCheckedAt}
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
