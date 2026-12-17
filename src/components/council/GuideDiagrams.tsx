// 「船橋と市議会のしくみ」の図。すべて装飾ではなく内容を持つので、図の下に同じ内容の文章を置く
const NAVY = '#10265c';

/** 二元代表制：市民が市長と議員を別々に選ぶ */
export function TwoRepresentatives({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 332" className={className} role="img" aria-labelledby="tworep-t">
      <title id="tworep-t">市民が選挙で市長と市議会議員を別々に選ぶ。市長は予算や条例の案を出し、市議会が審議して決める。議会は市長の仕事をチェックする</title>
      <defs>
        <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={NAVY} />
        </marker>
      </defs>
      {/* 市民 */}
      <rect x="210" y="226" width="220" height="96" rx="18" fill="#e2f5ea" stroke={NAVY} strokeWidth="3" />
      {[250, 290, 330, 370].map((x, i) => (
        <g key={x}>
          <circle cx={x + 10} cy="256" r="9" fill={['#ffd23f', '#00a3bf', '#ff8a65', '#2ea86b'][i]} stroke={NAVY} strokeWidth="2.5" />
          <path d={`M${x - 4} 282 Q${x + 10} 264 ${x + 24} 282`} fill={['#ffd23f', '#00a3bf', '#ff8a65', '#2ea86b'][i]} stroke={NAVY} strokeWidth="2.5" />
        </g>
      ))}
      <text x="320" y="312" textAnchor="middle" fontSize="18" fontWeight="700" fill={NAVY}>
        市民（有権者）
      </text>
      {/* 市長 */}
      <rect x="20" y="30" width="200" height="96" rx="18" fill="#fff6d6" stroke={NAVY} strokeWidth="3" />
      <text x="120" y="72" textAnchor="middle" fontSize="22" fontWeight="700" fill={NAVY}>
        市長
      </text>
      <text x="120" y="102" textAnchor="middle" fontSize="15" fill={NAVY}>
        市役所を動かす
      </text>
      {/* 議会 */}
      <rect x="420" y="30" width="200" height="96" rx="18" fill="#ddf6f8" stroke={NAVY} strokeWidth="3" />
      <text x="520" y="72" textAnchor="middle" fontSize="22" fontWeight="700" fill={NAVY}>
        市議会（50人）
      </text>
      <text x="520" y="102" textAnchor="middle" fontSize="15" fill={NAVY}>
        市の物事を決める
      </text>
      {/* 選挙の矢印 */}
      <path d="M262 222 L150 134" stroke={NAVY} strokeWidth="3" fill="none" markerEnd="url(#ah)" />
      <path d="M378 222 L490 134" stroke={NAVY} strokeWidth="3" fill="none" markerEnd="url(#ah)" />
      <text x="176" y="196" fontSize="15" fontWeight="700" fill={NAVY} textAnchor="middle">
        選挙
      </text>
      <text x="464" y="196" fontSize="15" fontWeight="700" fill={NAVY} textAnchor="middle">
        選挙
      </text>
      {/* 市長⇄議会 */}
      <path d="M226 62 L412 62" stroke={NAVY} strokeWidth="3" fill="none" markerEnd="url(#ah)" />
      <text x="320" y="52" textAnchor="middle" fontSize="15" fill={NAVY}>
        予算・条例の案を出す
      </text>
      <path d="M412 100 L226 100" stroke={NAVY} strokeWidth="3" fill="none" markerEnd="url(#ah)" />
      <text x="320" y="124" textAnchor="middle" fontSize="15" fill={NAVY}>
        決める・チェックする
      </text>
    </svg>
  );
}

/** 議案が決まるまでの流れ */
export const BILL_FLOW = [
  { title: '提出・説明', body: '市長や議員が議案を出し、本会議で内容を説明する' },
  { title: '質疑・付託', body: '本会議で質問したあと、分野ごとの委員会に任せる' },
  { title: '委員会で審査', body: '委員会で詳しく調べ、賛成・反対の意見を述べて採決する' },
  { title: '本会議で採決', body: '委員会の報告を受け、本会議の多数決で決める' },
] as const;

export function BillFlow() {
  return (
    <ol className="grid gap-3 sm:grid-cols-4">
      {BILL_FLOW.map((s, i) => (
        <li key={s.title} className="grid grid-cols-[2rem_1fr] gap-x-3 rounded-2xl bg-white p-4 ring-2 ring-night sm:flex sm:flex-col">
          <span className="row-span-2 flex size-8 items-center justify-center rounded-full bg-sun text-base font-bold tabular-nums">{i + 1}</span>
          <span className="text-lg font-bold sm:mt-2">{s.title}</span>
          <span className="text-sm text-ink-sub sm:mt-1">{s.body}</span>
        </li>
      ))}
    </ol>
  );
}
