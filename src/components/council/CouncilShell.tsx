import Link from 'next/link';
import { councilMeta, KAIHA_SEAT_COLORS } from '@/data/council';
import Logo from './Logo';
import JsonLd from '../JsonLd';
import { SITE_URL } from '@/lib/seo';

export type Crumb = { label: string; href?: string };
type NavKey = 'top' | 'candidates' | 'members' | 'themes' | 'areas' | 'votes' | 'guide' | 'match' | 'about';

type Props = {
  current?: NavKey;
  breadcrumbs?: Crumb[];
  children: React.ReactNode;
};

const NAV: { key: NavKey; label: string; href: string }[] = [
  { key: 'guide', label: 'はじめての人へ', href: '/guide' },
  { key: 'candidates', label: '立候補予定者', href: '/candidates' },
  { key: 'members', label: '議員一覧', href: '/members' },
  { key: 'match', label: '議案で比べる', href: '/match' },
  { key: 'themes', label: 'テーマ', href: '/themes' },
  { key: 'votes', label: '議案の賛否', href: '/votes' },
  { key: 'areas', label: '地域', href: '/areas' },
  { key: 'about', label: 'このサイトについて', href: '/about' },
];

export const CONTAINER = 'max-w-[1080px] mx-auto px-4 sm:px-6';

export default function CouncilShell({ current, breadcrumbs, children }: Props) {
  return (
    <>
      {breadcrumbs && breadcrumbs.length > 1 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbs.map((c, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: c.label,
              ...(c.href ? { item: `${SITE_URL}${c.href === '/' ? '' : c.href}` } : {}),
            })),
          }}
        />
      )}
      <a href="#main" className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-2 bg-white px-3 py-2 z-50">
        本文へ移動
      </a>
      {/* いまの議会の50議席を会派の色で並べた帯。サイト全体の目印 */}
      <div className="flex h-2" aria-hidden="true">
        {councilMeta.kaiha.flatMap((k) => Array<string>(k.count).fill(k.name)).map((k, i) => (
          <span key={i} className="flex-1" style={{ backgroundColor: KAIHA_SEAT_COLORS[k] ?? '#7f7f7f' }} />
        ))}
        {Array.from({ length: councilMeta.seats - councilMeta.current }, (_, i) => (
          <span key={`v${i}`} className="flex-1 bg-white" />
        ))}
      </div>
      <header className="border-b border-line">
        <div className={`${CONTAINER} flex flex-col gap-2 py-3 lg:flex-row lg:items-center lg:justify-between lg:py-4`}>
          <Link href="/" aria-label="船橋市議会議員選挙 2027 トップ" className="inline-block shrink-0 whitespace-nowrap rounded-lg py-1 hover:opacity-80">
            <Logo />
          </Link>
          <nav aria-label="サイト内" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:overflow-visible lg:px-0">
            <ul className="-mx-2 flex w-max gap-x-0.5 text-[15px] sm:gap-x-1 lg:mx-0 lg:w-auto">
              {NAV.map((n) => (
                // 「地域」「このサイトについて」は広い画面だけ。それ以外はトップ・フッターから（スマホのメニューは横にスクロールできる）
                <li key={n.key} className={n.key === 'about' || n.key === 'areas' ? 'hidden xl:block' : undefined}>
                  <Link
                    href={n.href}
                    aria-current={current === n.key ? 'page' : undefined}
                    className={`inline-block whitespace-nowrap rounded-full px-2 py-1 font-bold min-[400px]:px-2.5 sm:px-3 hover:bg-sun-tint ${
                      current === n.key ? 'bg-sun text-ink hover:bg-sun' : 'text-ink'
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="パンくずリスト" className={`${CONTAINER} pt-4`}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-ink-sub">
            {breadcrumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-2 min-w-0">
                {i > 0 && <span aria-hidden="true">＞</span>}
                {c.href ? (
                  <Link href={c.href} className="link">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="truncate max-w-[16em] sm:max-w-none">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <main id="main">{children}</main>

      <footer className="mt-20 bg-night text-white">
        <div className={`${CONTAINER} py-12 text-sm text-white/85 space-y-3`}>
          <p className="text-lg font-bold text-white">船橋市議会議員選挙 2027</p>
          <p className="max-w-[40em]">
            船橋市議会と船橋市選挙管理委員会の公開資料、議員本人・政党の発信をもとに、AIを使って整理しています（議員名簿は{councilMeta.updatedAt}時点、議決は{councilMeta.votesThrough}の分まで）。内容は各ページの出典で確認してください。誤りに気づいたら知らせてください。
          </p>
          <p>特定の候補者・政党・会派を支持するものではありません。</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-2">
            <li>
              <Link href="/guide" className="font-bold text-white underline underline-offset-4 hover:text-sun">
                船橋と市議会のしくみ
              </Link>
            </li>
            <li>
              <Link href="/areas" className="font-bold text-white underline underline-offset-4 hover:text-sun">
                地域から探す
              </Link>
            </li>
            <li>
              <Link href="/elections" className="font-bold text-white underline underline-offset-4 hover:text-sun">
                過去の選挙結果
              </Link>
            </li>
            <li>
              <Link href="/about" className="font-bold text-white underline underline-offset-4 hover:text-sun">
                このサイトについて
              </Link>
            </li>
            <li>
              <Link href="/updates" className="font-bold text-white underline underline-offset-4 hover:text-sun">
                更新履歴
              </Link>
            </li>
            <li>
              <Link href="/archive/mayor-2025" className="font-bold text-white underline underline-offset-4 hover:text-sun">
                2025年 船橋市長選挙の結果
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
