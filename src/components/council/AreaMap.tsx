import Link from 'next/link';
import { AREA_TINT } from '@/data/council/areas';

// 船橋市の5つの地域の略図。形は実際の境界ではなく、位置関係（北・西・中・東・南と海）だけを表す
const SHAPES: { slug: string; name: string; d: string; lx: number; ly: number }[] = [
  { slug: 'hokubu', name: '北部', d: 'M96 18 L196 8 L262 40 L276 112 L232 150 L150 156 L92 140 L74 84 Z', lx: 172, ly: 84 },
  { slug: 'seibu', name: '西部', d: 'M74 84 L92 140 L118 160 L112 236 L68 268 L18 250 L12 176 L40 120 Z', lx: 64, ly: 190 },
  { slug: 'chubu', name: '中部', d: 'M92 140 L150 156 L178 156 L184 226 L150 246 L112 236 L118 160 Z', lx: 148, ly: 198 },
  { slug: 'tobu', name: '東部', d: 'M178 156 L232 150 L276 112 L300 170 L290 250 L236 282 L192 262 L184 226 Z', lx: 240, ly: 210 },
  { slug: 'nanbu', name: '南部', d: 'M68 268 L112 236 L150 246 L184 226 L192 262 L236 282 L214 318 L120 330 L60 312 Z', lx: 144, ly: 286 },
];

export default function AreaMap({ current, className = '' }: { current?: string; className?: string }) {
  return (
    <figure className={className}>
      <svg viewBox="0 0 312 372" className="h-auto w-full" role="img" aria-labelledby="area-map-title">
        <title id="area-map-title">船橋市の5つの地域の略図。北部・西部・中部・東部・南部。南は東京湾に面している</title>
        <path d="M0 338 Q80 322 160 344 T312 334 L312 372 L0 372 Z" fill="#ddf6f8" />
        <text x="250" y="362" fontSize="12" fill="#00788c" fontWeight="700">
          東京湾
        </text>
        {SHAPES.map((s) => {
          const on = !current || current === s.slug;
          return (
            <Link key={s.slug} href={`/areas/${s.slug}`} aria-label={`${s.name}のページへ`} className="group outline-none">
              <path
                d={s.d}
                fill={AREA_TINT[s.slug].fill}
                fillOpacity={on ? 1 : 0.25}
                stroke="#10265c"
                strokeWidth={current === s.slug ? 4 : 2.5}
                strokeLinejoin="round"
                className="transition-[fill-opacity] group-hover:fill-opacity-80 group-focus-visible:stroke-[5]"
              />
              <text
                x={s.lx}
                y={s.ly}
                textAnchor="middle"
                fontSize="20"
                fontWeight="700"
                fill="#10265c"
                fillOpacity={on ? 1 : 0.5}
                className="pointer-events-none"
              >
                {s.name}
              </text>
            </Link>
          );
        })}
      </svg>
      <figcaption className="mt-1 text-xs text-ink-sub">略図です。形や境界線は実際の地図とは違います。</figcaption>
    </figure>
  );
}
