import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader } from '@/components/council/ui';
import MatchQuiz, { type MatchBill, type MatchMember } from '@/components/council/MatchQuiz';
import { councilMembers, councilMeta } from '@/data/council';
import { bills } from '@/data/council/bills';
import { themes } from '@/data/council/themes';
import { KAIHA_SEAT_COLORS } from '@/data/council';
import { dedupeSameTitle, matchCategory, normalizeTitle } from '@/lib/match-select';

export const metadata: Metadata = seo(
  '議案で比べる - 船橋市議会議員選挙 2027',
  '実際に船橋市議会で採決された議案・陳情にあなたが賛成か反対かを答えると、各会派・現職議員の実際の投票とどれだけ同じだったかが分かります。答えはどこにも送られません。',
);

export default function MatchPage() {
  const order = councilMeta.kaiha.map((k) => k.name);
  const members: MatchMember[] = [...councilMembers]
    .sort((a, b) => order.indexOf(a.kaiha) - order.indexOf(b.kaiha) || a.profile.kana.localeCompare(b.profile.kana, 'ja'))
    .map((m) => ({ id: m.id, name: m.name, kaiha: m.kaiha }));
  const idx = new Map(members.map((m, i) => [m.id, i]));
  const billThemes = new Map<string, string[]>();
  for (const t of themes) for (const s of t.bills) billThemes.set(s, [...(billThemes.get(s) ?? []), t.slug]);

  // 撤回の承認は議案の中身への賛否ではないので出さない。年度違いなど同じ件名の議案は1問にまとめる
  const all: MatchBill[] = bills.filter((b) => b.result !== '撤回承認').map((b) => {
    // 現職議員の投票を、members の並びに合わせた1文字ずつの列にする（y=賛成 n=反対 -=採決に加わらず・当時は議員でない）
    const v = Array<string>(members.length).fill('-');
    const kaiha: Record<string, { y: number; n: number }> = {};
    for (const x of b.votes) {
      const yn = x.vote === '賛成' ? 'y' : x.vote === '反対' ? 'n' : null;
      if (x.id && idx.has(x.id) && yn) v[idx.get(x.id)!] = yn;
      if (yn && x.kaiha !== '無所属') {
        kaiha[x.kaiha] ??= { y: 0, n: 0 };
        kaiha[x.kaiha][yn]++;
      }
    }
    return {
      slug: b.slug,
      title: b.title,
      kind: b.kind,
      label: `${b.session}・${b.kind}${b.no}`,
      date: b.date,
      summary: b.summary,
      result: b.result,
      gap: Math.abs(b.yesCount - b.noCount),
      cat: matchCategory(b.kind, b.title),
      nt: normalizeTitle(b.title),
      themes: billThemes.get(b.slug) ?? [],
      v: v.join(''),
      // 会派の態度：全員が同じ側なら y / n、割れていれば s
      k: Object.fromEntries(Object.entries(kaiha).map(([k, c]) => [k, c.n === 0 ? 'y' : c.y === 0 ? 'n' : 's'])),
    };
  });
  const data = dedupeSameTitle(all);

  return (
    <CouncilShell current="match" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '議案で比べる' }]}>
      <PageHeader
        title="議案で比べる"
        lead="今任期に船橋市議会で採決された議案・陳情に、あなたなら賛成か反対かを答えてください。各会派と現職議員の実際の投票と、どれだけ同じだったかが分かります。"
      />
      <div className={CONTAINER}>
        <MatchQuiz
          bills={data}
          members={members}
          kaihaOrder={order.filter((k) => k !== '無所属')}
          kaihaColors={KAIHA_SEAT_COLORS}
          themes={themes.map((t) => ({ slug: t.slug, name: t.name }))}
        />
      </div>
    </CouncilShell>
  );
}
