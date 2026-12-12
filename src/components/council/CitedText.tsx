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
                  className="text-blue-600 hover:underline"
                >
                  [{n}]
                </a>
              ) : (
                <a href={`#source-${n}`} className="text-blue-600 hover:underline">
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
  if (items.length === 0) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <ul className="space-y-2">
      {items.map((it, i) => (
        <li
          key={i}
          className={`text-sm text-gray-700 leading-relaxed flex gap-2 ${it.depth > 0 ? 'ml-5' : ''}`}
        >
          <span className="text-gray-400 shrink-0">{it.depth > 0 ? '–' : '・'}</span>
          <span className="min-w-0 break-words">
            <CitedText text={it.text} sources={sources} />
          </span>
        </li>
      ))}
    </ul>
  );
}
