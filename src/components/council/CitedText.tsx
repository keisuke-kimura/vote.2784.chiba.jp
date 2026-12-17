import type { ProfileLine, ProfileSource } from '@/types/council';

/** 本文中の [n] を出典リンク（上付き）に、**太字** を強調に変換して表示する */
export function CitedText({ text, sources }: { text: string; sources: ProfileSource[] }) {
  const parts = text.split(/(\[\d+\]|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        const cite = p.match(/^\[(\d+)\]$/);
        if (cite) {
          const n = Number(cite[1]);
          const src = sources.find((s) => s.n === n);
          return (
            <sup key={i} className="ml-0.5">
              {src?.url ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={src.label}
                  className="text-key underline underline-offset-2 hover:text-key-strong"
                >
                  [{n}]
                </a>
              ) : (
                <a href={`#source-${n}`} className="text-key underline underline-offset-2 hover:text-key-strong">
                  [{n}]
                </a>
              )}
            </sup>
          );
        }
        const bold = p.match(/^\*\*(.+)\*\*$/);
        if (bold) return <strong key={i}>{bold[1]}</strong>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export function CitedList({
  items,
  sources,
  empty = '掲載できる情報がありません。',
}: {
  items: ProfileLine[];
  sources: ProfileSource[];
  empty?: string;
}) {
  if (items.length === 0) return <p className="text-ink-sub">{empty}</p>;
  return (
    <ul className="max-w-[46em] list-disc space-y-2 pl-5 marker:text-ink-muted">
      {items.map((it, i) => (
        <li key={i} className={`break-words ${it.depth > 0 ? 'ml-5 list-[circle]' : ''}`}>
          <CitedText text={it.text} sources={sources} />
        </li>
      ))}
    </ul>
  );
}
