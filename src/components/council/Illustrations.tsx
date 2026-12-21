// このサイト用に描いた飾りの絵（すべて装飾なので読み上げ対象から外す）。
// 線は紺、面はサイトの差し色だけを使い、ステッカーのような太い線でそろえる
const NAVY = '#10265c';
const SUN = '#ffd23f';
const SEA = '#00a3bf';
const CORAL = '#ff8a65';
const LEAF = '#2ea86b';
const W = '#ffffff';
const S = { stroke: NAVY, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** トップ：船橋の海と船、投票箱 */
export function HeroScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden="true" role="presentation">
      {/* 雲 */}
      <path d="M40 62a16 16 0 0 1 30-8 13 13 0 0 1 22 10H40z" fill={W} {...S} />
      <path d="M262 40a14 14 0 0 1 26-6 11 11 0 0 1 19 9h-45z" fill={W} {...S} />
      {/* 街なみ */}
      <g fill="#fff3c4" {...S} strokeWidth={2.5}>
        <rect x="24" y="118" width="34" height="74" rx="3" />
        <rect x="62" y="96" width="28" height="96" rx="3" />
        <rect x="94" y="130" width="40" height="62" rx="3" />
        <rect x="300" y="110" width="36" height="82" rx="3" />
      </g>
      <g fill={NAVY}>
        {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <rect key={`a${r}${c}`} x={31 + c * 12} y={128 + r * 14} width="7" height="7" rx="1" />))}
        {[0, 1, 2, 3, 4].map((r) => <rect key={`b${r}`} x={72} y={106 + r * 15} width="8" height="7" rx="1" />)}
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`c${r}${c}`} x={101 + c * 11} y={140 + r * 14} width="6" height="6" rx="1" />))}
        {[0, 1, 2, 3].map((r) => <rect key={`d${r}`} x={312} y={122 + r * 15} width="12" height="7" rx="1" />)}
      </g>
      {/* 海 */}
      <path d="M0 196c20-12 40-12 60 0s40 12 60 0 40-12 60 0 40 12 60 0 40-12 60 0 40 12 60 0v64H0z" fill={SEA} {...S} />
      <path d="M30 228c12-7 24-7 36 0M120 236c12-7 24-7 36 0M250 230c12-7 24-7 36 0" fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" />
      {/* 船 */}
      <g transform="translate(34 158)">
        <path d="M0 30h84l-12 22H12z" fill={CORAL} {...S} />
        <rect x="22" y="10" width="36" height="20" rx="3" fill={W} {...S} />
        <rect x="30" y="-4" width="10" height="14" fill={NAVY} />
        <circle cx="32" cy="20" r="3" fill={NAVY} />
        <circle cx="46" cy="20" r="3" fill={NAVY} />
      </g>
      {/* 投票箱 */}
      <g transform="translate(176 96)">
        <path d="M0 26l14-18h96l14 18z" fill={W} {...S} />
        <rect x="0" y="26" width="124" height="98" rx="6" fill={W} {...S} />
        <rect x="44" y="12" width="36" height="6" rx="3" fill={NAVY} />
        <text x="62" y="86" textAnchor="middle" fontSize="28" fontWeight="700" fill={NAVY}>
          投票
        </text>
        <rect x="18" y="40" width="88" height="6" rx="3" fill={SUN} />
      </g>
      {/* 投票用紙 */}
      <g transform="translate(222 26) rotate(-8)">
        <rect x="0" y="0" width="44" height="64" rx="4" fill={W} {...S} />
        <path d="M10 16h24M10 28h24M10 40h16" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
        <circle cx="31" cy="48" r="6" fill={CORAL} />
      </g>
      <path d="M210 40l-12-6M208 58l-14 0M276 34l12-8" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

/** トップ：前回の立候補者と同じ73人の中から、1人を選ぶ。人の色は会派・政党とは関係ない */
const CROWD_ROWS = [8, 10, 11, 12, 12, 11, 9]; // 合計73（2023年の立候補者数）
const CROWD_COLORS = [SEA, W, LEAF, CORAL, W, NAVY, SEA, '#7a5cc4', W, LEAF, CORAL];
export function HeroCrowd({ className = '' }: { className?: string }) {
  const people: { x: number; y: number; c: string; pick: boolean }[] = [];
  let n = 0;
  CROWD_ROWS.forEach((count, r) => {
    const y = 74 + r * 31;
    const x0 = 180 - ((count - 1) * 29) / 2;
    for (let i = 0; i < count; i++) {
      people.push({ x: x0 + i * 29 + (r % 2 ? 3 : -3), y, c: CROWD_COLORS[(n * 7 + r * 3) % CROWD_COLORS.length], pick: r === 3 && i === 8 });
      n++;
    }
  });
  const pick = people.find((p) => p.pick)!;
  return (
    <svg viewBox="0 0 480 330" className={className} aria-hidden="true" role="presentation">
      {/* 選んだ1人から投票箱へ */}
      <path d={`M${pick.x + 20} ${pick.y - 26}C${pick.x + 70} ${pick.y - 90} 380 90 404 176`} fill="none" stroke={NAVY} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" />
      {people.map((p, i) =>
        p.pick ? null : (
          <g key={i}>
            <path d={`M${p.x - 11} ${p.y + 12}a11 11 0 0 1 22 0z`} fill={p.c} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
            <circle cx={p.x} cy={p.y - 6} r={7.5} fill={W} stroke={NAVY} strokeWidth={2.5} />
          </g>
        ),
      )}
      {/* 選んだ1人 */}
      <g transform={`translate(${pick.x} ${pick.y})`}>
        <circle cx="0" cy="0" r="27" fill={W} {...S} />
        <path d="M-12 14a12 12 0 0 1 24 0z" fill={CORAL} stroke={NAVY} strokeWidth={2.5} strokeLinejoin="round" />
        <circle cx="0" cy="-5" r="8" fill={W} stroke={NAVY} strokeWidth={2.5} />
        <circle cx="0" cy="0" r="34" fill="none" stroke={CORAL} strokeWidth={4} strokeDasharray="10 7" strokeLinecap="round" />
      </g>
      {/* 吹き出しのラベル */}
      <g transform="translate(6 6)">
        <rect x="0" y="0" width="186" height="40" rx="20" fill={NAVY} />
        <text x="93" y="26" textAnchor="middle" fontSize="16" fontWeight="700" fill={W}>
          前回の立候補者 73人
        </text>
      </g>
      <g transform={`translate(${pick.x - 84} ${pick.y + 40})`}>
        <rect x="0" y="0" width="168" height="38" rx="19" fill={W} {...S} />
        <path d="M75 2.5L84 -9l9 11.5" fill={W} {...S} />
        <text x="84" y="25" textAnchor="middle" fontSize="16" fontWeight="700" fill={NAVY}>
          投票できるのは1人
        </text>
      </g>
      {/* 投票用紙と投票箱 */}
      <g transform="translate(372 110) rotate(12)">
        <rect x="0" y="0" width="34" height="48" rx="3" fill={W} {...S} strokeWidth={2.5} />
        <path d="M8 12h18M8 21h18M8 30h10" stroke={NAVY} strokeWidth={2.5} strokeLinecap="round" />
        <circle cx="24" cy="36" r="5" fill={CORAL} />
      </g>
      <g transform="translate(372 196)">
        <path d="M0 18l10-14h80l10 14z" fill={W} {...S} />
        <rect x="0" y="18" width="100" height="84" rx="6" fill={W} {...S} />
        <rect x="34" y="8" width="32" height="5" rx="2.5" fill={NAVY} />
        <rect x="14" y="30" width="72" height="6" rx="3" fill={SUN} />
        <text x="50" y="74" textAnchor="middle" fontSize="24" fontWeight="700" fill={NAVY}>
          投票
        </text>
      </g>
    </svg>
  );
}

/** トップの下端：船橋の街なみ、電車、海（三番瀬）と船 */
export function HeroTown({ className = '' }: { className?: string }) {
  const blds = [
    [0, 60, 50], [54, 34, 70], [92, 48, 46], [146, 30, 84], [180, 56, 58], [240, 38, 40], [300, 44, 76], [348, 32, 52],
    [384, 60, 64], [450, 36, 90], [490, 50, 50], [700, 42, 60], [746, 32, 96], [782, 58, 52], [844, 40, 74], [888, 54, 44],
    [946, 36, 82], [986, 48, 56], [1038, 30, 70], [1072, 56, 48], [1132, 40, 86], [1176, 40, 54],
  ];
  const fills = ['#fff3c4', W, '#ffe7a0'];
  return (
    <svg viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" role="presentation">
      <g {...S} strokeWidth={2.5}>
        {blds.map(([x, w, h], i) => (
          <rect key={i} x={x} y={104 - h} width={w} height={h + 4} rx="3" fill={fills[i % 3]} />
        ))}
      </g>
      <g fill={NAVY} opacity="0.85">
        {blds.map(([x, w, h], i) =>
          Array.from({ length: Math.floor((h - 14) / 16) }, (_, r) => (
            <rect key={`${i}-${r}`} x={x + 8} y={104 - h + 10 + r * 16} width={w - 16} height="5" rx="2" />
          )),
        )}
      </g>
      {/* 高架を走る電車 */}
      <rect x="0" y="98" width="1200" height="8" fill={NAVY} />
      <g transform="translate(530 62)">
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${k * 54} 0)`}>
            <rect x="0" y="0" width="50" height="34" rx="6" fill={W} {...S} strokeWidth={2.5} />
            <rect x="0" y="20" width="50" height="6" fill={LEAF} />
            <rect x="8" y="7" width="12" height="9" rx="2" fill={SEA} />
            <rect x="28" y="7" width="12" height="9" rx="2" fill={SEA} />
          </g>
        ))}
      </g>
      {/* 海 */}
      <path d="M0 116c25-10 50-10 75 0s50 10 75 0 50-10 75 0 50 10 75 0 50-10 75 0 50 10 75 0 50-10 75 0 50 10 75 0 50-10 75 0 50 10 75 0 50-10 75 0 50 10 75 0 50-10 75 0 50 10 75 0 50-10 75 0 50 10 75 0v34H0z" fill={SEA} {...S} />
      <path d="M90 136c10-6 20-6 30 0M420 140c10-6 20-6 30 0M760 134c10-6 20-6 30 0M1060 140c10-6 20-6 30 0" fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" />
      <g transform="translate(250 104)">
        <path d="M0 22h66l-10 18H10z" fill={CORAL} {...S} strokeWidth={2.5} />
        <rect x="18" y="6" width="28" height="16" rx="3" fill={W} {...S} strokeWidth={2.5} />
        <rect x="24" y="-4" width="8" height="10" fill={NAVY} />
      </g>
    </svg>
  );
}

/** 立候補予定者：メガホンを持つ人 */
export function CandidatesArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true" role="presentation">
      <circle cx="40" cy="28" r="14" fill={W} {...S} />
      <path d="M18 86v-16a22 22 0 0 1 44 0v16z" fill={SEA} {...S} />
      <path d="M58 52l26-14v36L58 60z" fill={CORAL} {...S} />
      <rect x="50" y="50" width="10" height="12" rx="2" fill={W} {...S} />
      <path d="M92 44l10-6M94 56h12M92 68l10 6" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

/** 議員一覧：議場の席（半円） */
export function MembersArt({ className = '' }: { className?: string }) {
  const colors = [SEA, LEAF, CORAL, SUN, SEA, LEAF, CORAL];
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true" role="presentation">
      {colors.map((c, i) => {
        const a = Math.PI - (Math.PI * i) / (colors.length - 1);
        const x = 60 + 44 * Math.cos(a);
        const y = 76 - 44 * Math.sin(a);
        return (
          <g key={i}>
            <circle cx={x} cy={y - 8} r="7" fill={W} {...S} strokeWidth={2.5} />
            <path d={`M${x - 9} ${y + 8}a9 9 0 0 1 18 0z`} fill={c} {...S} strokeWidth={2.5} />
          </g>
        );
      })}
      <rect x="44" y="64" width="32" height="20" rx="3" fill={W} {...S} />
    </svg>
  );
}

/** 議案ごとの賛否：賛成・反対の札を挙げる手 */
export function VotesArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true" role="presentation">
      <g transform="rotate(-6 34 40)">
        <rect x="12" y="10" width="44" height="30" rx="4" fill="#0031d8" {...S} />
        <text x="34" y="31" textAnchor="middle" fontSize="15" fontWeight="700" fill={W}>
          賛成
        </text>
        <rect x="30" y="40" width="8" height="40" rx="3" fill={W} {...S} />
      </g>
      <g transform="rotate(6 86 40)">
        <rect x="64" y="10" width="44" height="30" rx="4" fill="#c74700" {...S} />
        <text x="86" y="31" textAnchor="middle" fontSize="15" fontWeight="700" fill={W}>
          反対
        </text>
        <rect x="82" y="40" width="8" height="40" rx="3" fill={W} {...S} />
      </g>
    </svg>
  );
}

/** 選挙までの流れの絵 */
export function StepArt({ kind, className = '' }: { kind: 'briefing' | 'notice' | 'early' | 'day'; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" role="presentation">
      {kind === 'briefing' && (
        <>
          <rect x="8" y="12" width="48" height="32" rx="4" fill={W} {...S} />
          <path d="M16 24h24M16 32h16" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
          <circle cx="20" cy="54" r="5" fill={SEA} {...S} strokeWidth={2.5} />
          <circle cx="32" cy="54" r="5" fill={LEAF} {...S} strokeWidth={2.5} />
          <circle cx="44" cy="54" r="5" fill={CORAL} {...S} strokeWidth={2.5} />
        </>
      )}
      {kind === 'notice' && (
        <>
          <rect x="8" y="8" width="48" height="36" rx="3" fill={W} {...S} />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
            <rect key={`${r}${c}`} x={13 + c * 10.5} y={13 + r * 10} width="8" height="7" rx="1" fill={[SEA, LEAF, CORAL, SUN][(r + c) % 4]} />
          )))}
          <path d="M18 44v14M46 44v14" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
        </>
      )}
      {kind === 'early' && (
        <>
          <rect x="10" y="12" width="44" height="42" rx="4" fill={W} {...S} />
          <rect x="10" y="12" width="44" height="11" rx="4" fill={CORAL} {...S} />
          <path d="M20 8v8M44 8v8" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
          <path d="M22 38l7 7 13-14" fill="none" stroke={LEAF} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === 'day' && (
        <>
          <path d="M8 26l6-8h36l6 8z" fill={W} {...S} />
          <rect x="8" y="26" width="48" height="32" rx="4" fill={SUN} {...S} />
          <rect x="24" y="20" width="16" height="4" rx="2" fill={NAVY} />
          <rect x="25" y="4" width="14" height="20" rx="2" fill={W} {...S} strokeWidth={2.5} />
        </>
      )}
    </svg>
  );
}

/** 政策テーマのアイコン */
export function ThemeIcon({ slug, className = '' }: { slug: string; className?: string }) {
  const s = { ...S, strokeWidth: 2.5 };
  const body: Record<string, React.ReactNode> = {
    kosodate: (
      <>
        <circle cx="15" cy="12" r="5" fill={W} {...s} />
        <path d="M7 34v-8a8 8 0 0 1 16 0v8z" fill={SEA} {...s} />
        <circle cx="29" cy="20" r="4" fill={W} {...s} />
        <path d="M23 34v-5a6 6 0 0 1 12 0v5z" fill={SUN} {...s} />
      </>
    ),
    kyoiku: (
      <>
        <path d="M20 12c-4-3-9-4-14-3v22c5-1 10 0 14 3z" fill={W} {...s} />
        <path d="M20 12c4-3 9-4 14-3v22c-5-1-10 0-14 3z" fill={SEA} {...s} />
      </>
    ),
    iryo: (
      <>
        <rect x="6" y="6" width="28" height="28" rx="8" fill={W} {...s} />
        <path d="M17 12h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill={SEA} {...s} />
      </>
    ),
    fukushi: (
      <>
        <path d="M20 31s-11-6-11-13a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 7-11 13-11 13z" fill={CORAL} {...s} />
        <path d="M4 32c5 0 8-3 12-3h8" fill="none" {...s} />
      </>
    ),
    bousai: (
      <>
        <path d="M20 5l13 5v9c0 8-6 13-13 16-7-3-13-8-13-16v-9z" fill={SUN} {...s} />
        <path d="M14 20l4 4 8-8" fill="none" {...s} strokeWidth={3} />
      </>
    ),
    machi: (
      <>
        <path d="M6 19L20 7l14 12" fill="none" {...s} />
        <path d="M10 16v18h20V16" fill={W} {...s} />
        <rect x="17" y="24" width="6" height="10" fill={LEAF} {...s} />
      </>
    ),
    kotsu: (
      <>
        <rect x="7" y="7" width="26" height="22" rx="5" fill={SEA} {...s} />
        <rect x="11" y="11" width="18" height="8" rx="2" fill={W} {...s} />
        <circle cx="13" cy="33" r="3" fill={W} {...s} />
        <circle cx="27" cy="33" r="3" fill={W} {...s} />
      </>
    ),
    kankyo: (
      <>
        <path d="M8 32C8 16 18 8 33 7c0 15-8 25-22 25z" fill={LEAF} {...s} />
        <path d="M8 32l14-14" fill="none" {...s} />
      </>
    ),
    sangyo: (
      <>
        <rect x="8" y="18" width="24" height="16" fill={W} {...s} />
        <path d="M6 18l3-10h22l3 10z" fill={CORAL} {...s} />
        <rect x="16" y="24" width="8" height="10" fill={SUN} {...s} />
      </>
    ),
    gyozai: (
      <>
        <path d="M5 14L20 6l15 8z" fill={W} {...s} />
        <path d="M9 15v14M16 15v14M24 15v14M31 15v14" {...s} />
        <rect x="5" y="29" width="30" height="5" fill={SEA} {...s} />
      </>
    ),
    jinken: (
      <>
        <circle cx="11" cy="14" r="4" fill={W} {...s} />
        <circle cx="20" cy="11" r="4" fill={W} {...s} />
        <circle cx="29" cy="14" r="4" fill={W} {...s} />
        <path d="M4 32a7 7 0 0 1 14 0z" fill={CORAL} {...s} />
        <path d="M13 30a7 7 0 0 1 14 0z" fill={SUN} {...s} />
        <path d="M22 32a7 7 0 0 1 14 0z" fill={LEAF} {...s} />
      </>
    ),
    bunka: (
      <>
        <path d="M15 28V9l16-4v19" fill="none" {...s} />
        <circle cx="11" cy="28" r="5" fill={CORAL} {...s} />
        <circle cx="27" cy="24" r="5" fill={SUN} {...s} />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" role="presentation">
      {body[slug] ?? <circle cx="20" cy="20" r="12" fill={SEA} {...s} />}
    </svg>
  );
}
