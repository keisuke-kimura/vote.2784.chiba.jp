import Link from 'next/link';
import type { SiteUpdate, UpdateKind } from '@/data/council/updates';

const TINT: Record<UpdateKind, string> = { 情報: 'bg-sun', 訂正: 'bg-coral-tint', 機能: 'bg-sea-tint' };

export default function UpdateList({ items }: { items: SiteUpdate[] }) {
  return (
    <ul className="space-y-3">
      {items.map((u) => (
        <li key={u.text} className="grid grid-cols-[3.5rem_1fr] items-start gap-x-3">
          <span className={`rounded-full text-center text-sm font-bold leading-7 text-ink ${TINT[u.kind]}`}>{u.kind}</span>
          <p>
            {u.text}
            {u.href && (
              <>
                {' '}
                <Link href={u.href} className="link whitespace-nowrap" aria-label={`ページを見る：${u.text}`}>
                  ページを見る
                </Link>
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
