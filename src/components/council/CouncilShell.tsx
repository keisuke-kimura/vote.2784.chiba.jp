import Link from 'next/link';
import { councilMeta } from '@/data/council';

export type Crumb = { label: string; href?: string };
type NavKey = 'top' | 'members' | 'votes' | 'about';

type Props = {
  current?: NavKey;
  breadcrumbs?: Crumb[];
  children: React.ReactNode;
};

const NAV: { key: NavKey; label: string; href: string }[] = [
  { key: 'members', label: '議員一覧', href: '/council/members' },
  { key: 'votes', label: '議案ごとの賛否', href: '/council/votes' },
  { key: 'about', label: 'このサイトについて', href: '/council/about' },
];

export const CONTAINER = 'max-w-[1080px] mx-auto px-4 sm:px-6';

export default function CouncilShell({ current, breadcrumbs, children }: Props) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-white px-3 py-2 z-50">
        本文へ移動
      </a>
      <header className="border-b border-line">
        <div className={`${CONTAINER} flex flex-col gap-2 py-3 md:flex-row md:items-center md:justify-between md:py-4`}>
          <Link href="/council" className="text-lg font-bold text-ink hover:underline underline-offset-4 md:text-xl">
            船橋市議会議員選挙 2027
          </Link>
          <nav aria-label="サイト内">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
              {NAV.map((n) => (
                <li key={n.key}>
                  <Link
                    href={n.href}
                    aria-current={current === n.key ? 'page' : undefined}
                    className={`inline-block py-1 underline-offset-[6px] hover:underline ${
                      current === n.key ? 'font-bold underline decoration-2 decoration-key' : 'text-ink'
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

      <footer className="mt-20 border-t border-line bg-surface">
        <div className={`${CONTAINER} py-10 text-sm text-ink-sub space-y-3`}>
          <p className="font-bold text-ink">船橋市議会議員選挙 2027</p>
          <p className="max-w-[40em]">
            船橋市議会と船橋市選挙管理委員会の公開資料、議員本人・政党の発信をもとに、AIを使って整理しています（{councilMeta.updatedAt}時点）。
            内容は各ページの出典で確認してください。誤りに気づいたら知らせてください。
          </p>
          <p>特定の候補者・政党・会派を支持するものではありません。</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-2">
            <li>
              <Link href="/council/about" className="link">
                このサイトについて
              </Link>
            </li>
            <li>
              <Link href="/mayor-2025" className="link">
                2025年 船橋市長選挙（終了）
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
