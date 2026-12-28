import type { Metadata } from 'next';
import Link from 'next/link';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section, ext, type Accent } from '@/components/council/ui';
import { ResultTable } from '@/components/council/Elections';
import { byElections, jpDate } from '@/data/council/elections';

const years = byElections.map((e) => `${e.year}年`).join('・');

export const metadata: Metadata = seo(
  `船橋市議会議員 補欠選挙の結果（${years}）`,
  `市長選と同じ日に行われた船橋市議会議員補欠選挙（${years}）の、全候補者の得票と当落をまとめています。`,
);

const ACCENTS: Accent[] = ['sun', 'sea', 'coral'];

export default function ByElectionsPage() {
  return (
    <CouncilShell breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '過去の選挙結果', href: '/elections' }, { label: '補欠選挙' }]}>
      <PageHeader
        title="補欠選挙の結果"
        lead="議員の欠員を埋めるため、市長選と同じ日に行われた選挙です。どの回も1人だけを選びました。50人を選ぶ一般選挙とは、必要な票の数が大きく違います。"
      />
      <div className={CONTAINER}>
        {byElections.map((e, i) => (
          <Section
            key={e.year}
            id={`y${e.year}`}
            accent={ACCENTS[i % ACCENTS.length]}
            title={`${e.year}年`}
            note={`${jpDate(e.date)}投票。立候補${e.candidates}人、投票率${e.turnout.toFixed(2)}%。`}
          >
            <ResultTable e={e} />
            <p className="mt-3 text-sm text-ink-sub">
              出典：
              <a href={e.source} {...ext} className="link">
                船橋市選挙管理委員会 {e.year}年 開票結果
              </a>
            </p>
          </Section>
        ))}
        <p className="text-sm text-ink-sub">市の開票結果のページには、補欠選挙の党派は載っていません。得票の小数は、同じ名字などで分けられた票（按分票）によるものです。</p>
        <p className="mt-6">
          <Link href="/elections" className="link">
            過去の選挙結果に戻る
          </Link>
        </p>
      </div>
    </CouncilShell>
  );
}
