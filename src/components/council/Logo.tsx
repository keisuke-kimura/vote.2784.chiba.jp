import { councilMeta } from '@/data/council';
import { kaihaColor } from '@/data/council/colors';

// 議会の議席を半円に並べたマーク。色は今の会派の人数の割合に合わせて塗る
function seatColors(n: number): string[] {
  const total = councilMeta.seats;
  const seq: string[] = councilMeta.kaiha.flatMap((k) => Array<string>(k.count).fill(kaihaColor(k.name)));
  while (seq.length < total) seq.push('#ffffff');
  return Array.from({ length: n }, (_, i) => seq[Math.min(total - 1, Math.floor(((i + 0.5) / n) * total))]);
}

function ArcMark({ size = 58 }: { size?: number }) {
  // 外側9席・内側6席の2列
  const rows = [
    { r: 19.5, n: 9, dot: 3.7 },
    { r: 11, n: 6, dot: 3.5 },
  ];
  const all = rows.flatMap((row) =>
    Array.from({ length: row.n }, (_, i) => {
      const a = Math.PI - (Math.PI * i) / (row.n - 1);
      return { x: 24 + row.r * Math.cos(a), y: 25 - row.r * Math.sin(a), a, dot: row.dot };
    }),
  );
  // 左から右へ角度順に並べ、会派の色を順に割り当てる
  all.sort((p, q) => q.a - p.a);
  const colors = seatColors(all.length);
  return (
    <svg width={size} height={(size * 29) / 48} viewBox="0 0 48 29" aria-hidden="true" className="shrink-0">
      {all.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.dot} fill={colors[i]} stroke={colors[i] === '#ffffff' ? '#666' : 'none'} strokeWidth={0.8} />
      ))}
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <ArcMark />
      <span className="flex items-center gap-1.5 leading-none">
        <span className="text-[22px] font-bold tracking-[0.04em] text-ink md:text-[24px]">船橋市議選</span>
        <span className="rounded-md bg-sun px-1.5 py-1 text-[15px] font-bold tabular-nums tracking-normal text-ink md:text-base">2027</span>
      </span>
    </span>
  );
}
