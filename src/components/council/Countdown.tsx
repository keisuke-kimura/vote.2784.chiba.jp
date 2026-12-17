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
    <p className="inline-flex shrink-0 items-baseline gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2 text-ink shadow-[0_3px_0_#10265c] sm:gap-2 sm:px-5">
      {days === 0 ? (
        <span className="text-xl font-bold">きょうが投票日です</span>
      ) : (
        <>
          <span className="text-sm font-bold sm:text-base">投票日まで</span>
          <span className="text-sm font-bold sm:text-base">あと</span>
          <span className="text-3xl font-bold tabular-nums leading-none sm:text-4xl">{days}</span>
          <span className="text-base font-bold">日</span>
        </>
      )}
    </p>
  );
}
