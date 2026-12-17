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
    <p className="inline-flex shrink-0 flex-col whitespace-nowrap rounded-2xl bg-white px-4 py-2.5 leading-none text-ink shadow-[0_3px_0_#10265c] sm:px-5">
      {days === 0 ? (
        <span className="text-xl font-bold">きょうが投票日です</span>
      ) : (
        <>
          <span className="text-sm font-bold">投票日まで</span>
          <span className="mt-1.5 flex items-baseline gap-1">
            <span className="text-sm font-bold">あと</span>
            <span className="text-[34px] font-bold tabular-nums sm:text-[40px]">{days}</span>
            <span className="text-base font-bold">日</span>
          </span>
        </>
      )}
    </p>
  );
}
