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
