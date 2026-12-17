// /council 共通の小さな部品（デジタル庁デザインシステムの考え方に合わせ、装飾より構造で見せる）
import Link from 'next/link';
import { CONTAINER } from './CouncilShell';

export function PageHeader({ title, lead, children }: { title: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={`${CONTAINER} pt-6 pb-8`}>
      <h1 className="text-[28px] sm:text-[32px] font-bold leading-[1.4] text-ink">{title}</h1>
      {lead && <div className="mt-3 max-w-[42em] text-base text-ink-sub">{lead}</div>}
      {children}
    </div>
  );
}

export function Section({
  id,
  title,
  note,
  children,
  className = '',
}: {
  id?: string;
  title: string;
  note?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`border-t border-line pt-6 pb-10 scroll-mt-4 ${className}`}>
      <h2 className="text-2xl font-bold leading-[1.5] text-ink">{title}</h2>
      {note && <div className="mt-2 max-w-[48em] text-sm text-ink-sub">{note}</div>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

const BTN = 'inline-flex items-center justify-center min-h-12 px-6 rounded-lg text-base font-bold underline-offset-4 hover:underline';

export function ButtonLink({ href, children, variant = 'primary' }: { href: string; children: React.ReactNode; variant?: 'primary' | 'secondary' }) {
  const cls =
    variant === 'primary'
      ? `${BTN} bg-key text-white hover:bg-key-strong`
      : `${BTN} bg-white text-key border border-key hover:bg-key-tint`;
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** 賛否の表示。色だけに頼らず必ず文字で示す */
export function VoteTag({ vote }: { vote: string }) {
  const label = vote === '議長（表決権なし）' ? '議長' : vote;
  const cls =
    vote === '賛成'
      ? 'bg-yes text-white border-yes'
      : vote === '反対'
        ? 'bg-no text-white border-no'
        : 'bg-white text-ink-sub border-line';
  return <span className={`inline-block shrink-0 rounded border px-1.5 text-xs font-bold leading-6 ${cls}`}>{label}</span>;
}

/** 賛成・反対の割合（数字を主、棒を従とする） */
export function VoteRatio({ yes, no, className = '' }: { yes: number; no: number; className?: string }) {
  const total = yes + no;
  return (
    <span className={`flex h-2 w-full overflow-hidden bg-line-weak ${className}`} aria-hidden="true">
      <span className="bg-yes" style={{ width: `${total ? (yes / total) * 100 : 0}%` }} />
      <span className="bg-no" style={{ width: `${total ? (no / total) * 100 : 0}%` }} />
    </span>
  );
}

export const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
