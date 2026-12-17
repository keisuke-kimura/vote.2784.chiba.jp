'use client';

import { useEffect, useState } from 'react';

// 投票日までの日数（日本時間の日付で数える）。静的ページなので表示はブラウザ側で計算する
const VOTING_DAY_JST = Date.UTC(2027, 3, 25); // 2027-04-25

export default function Countdown() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const now = new Date(Date.now() + 9 * 3600 * 1000); // JST
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    setDays(Math.round((VOTING_DAY_JST - today) / 86400000));
  }, []);
  if (days === null || days < 0) return null;
  return (
    <p className="inline-flex items-baseline gap-2 rounded-full bg-white px-5 py-2 text-ink shadow-[0_3px_0_#10265c]">
      {days === 0 ? (
        <span className="text-xl font-bold">きょうが投票日です</span>
      ) : (
        <>
          <span className="text-base font-bold">投票日まで あと</span>
          <span className="text-4xl font-bold tabular-nums leading-none">{days}</span>
          <span className="text-base font-bold">日</span>
        </>
      )}
    </p>
  );
}
