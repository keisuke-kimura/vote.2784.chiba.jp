import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section } from '@/components/council/ui';
import { ThemeIcon } from '@/components/council/Illustrations';
import { themes } from '@/data/council/themes';
import { councilMeta } from '@/data/council';

export const metadata: Metadata = seo(
  'テーマから探す - 船橋市議会議員選挙 2027',
  '子育て・教育・防災などのテーマごとに、議員の一般質問、関わる議案、立候補予定者の政策をまとめています。',
);

const TINTS = ['bg-sun-tint', 'bg-sea-tint', 'bg-coral-tint', 'bg-leaf-tint'];

export default function ThemesPage() {
  const classified = councilMeta.themeTopicsTotal - councilMeta.themeUnclassified;
  return (
    <CouncilShell current="themes" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: 'テーマから探す' }]}>
      <PageHeader
        title="テーマから探す"
        lead="気になるテーマを選ぶと、そのテーマについて一般質問をした議員と質問の項目、関わる議案の賛否、そのテーマを掲げる立候補予定者を見られます。"
      />
      <div className={CONTAINER}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {themes.map((t, i) => (
            <li key={t.slug}>
              <Link
                href={`/themes/${t.slug}`}
                className={`flex h-full flex-col gap-2 rounded-2xl p-4 hover:outline hover:outline-2 hover:outline-ink sm:p-5 ${TINTS[i % TINTS.length]}`}
              >
                <ThemeIcon slug={t.slug} className="size-11" />
                <span className="text-lg font-bold leading-snug text-ink">{t.name}</span>
                <span className="mt-auto text-sm text-ink-sub">
                  <span className="block whitespace-nowrap">質問 {t.items.length}項目</span>
                  <span className="block whitespace-nowrap">議員 {t.members.length}人</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Section accent="leaf" title="テーマの分け方" className="mt-8">
          <ul className="max-w-[46em] list-disc space-y-2 pl-5">
            <li>
              今任期の一般質問の項目（{councilMeta.themeTopicsTotal}項目）を、言葉（キーワード）で機械的に振り分けています。{classified}項目がどれかのテーマに入り、1つの項目が複数のテーマに入ることもあります。目安として見てください。
            </li>
            <li>項目は事前に出す「通告」の見出しです。実際のやりとりは会議録で確かめてください。</li>
            <li>質問の数が多いほどよい、少ないほど悪い、ということではありません。議長・副議長は在任中に一般質問をしません。</li>
          </ul>
        </Section>
      </div>
    </CouncilShell>
  );
}
