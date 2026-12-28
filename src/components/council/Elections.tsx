// 過去の市議選のページで使う部品
import Link from 'next/link';
import { border, electionPath, formatVotes, pastResults, personPath, type PastElection } from '@/data/council/elections';

/** 候補者ごとの得票。当選も落選も同じ大きさで並べ、境目に線を引く */
export function ResultTable({ e }: { e: PastElection }) {
  const max = e.results[0].votes;
  const hasParty = e.results.some((r) => r.party);
  return (
    <table className="w-full border-t border-line text-[15px]">
      <caption className="sr-only">{e.year}年の候補者ごとの得票</caption>
      <thead>
        <tr className="border-b border-line bg-surface text-left text-sm">
          <th scope="col" className="w-10 py-2 pl-2 font-bold sm:w-14">順位</th>
          <th scope="col" className="py-2 pl-3 font-bold">氏名</th>
          {hasParty && <th scope="col" className="hidden py-2 pl-3 font-bold sm:table-cell">党派</th>}
          <th scope="col" className="hidden w-[36%] py-2 pl-3 font-bold md:table-cell" aria-hidden="true" />
          <th scope="col" className="py-2 pl-2 text-right font-bold">得票</th>
          <th scope="col" className="w-14 py-2 pr-2 text-right font-bold">結果</th>
        </tr>
      </thead>
      <tbody>
        {e.results.map((r, i) => (
          <tr key={r.name} className={i === e.seats - 1 ? 'border-b-4 border-night' : 'border-b border-line-weak'}>
            <td className="py-2 pl-2 tabular-nums text-ink-sub">{r.rank}</td>
            <th scope="row" className="py-2 pl-3 text-left font-bold">
              {r.person ? (
                <Link href={personPath(r.person)} className="link">
                  {r.name}
                </Link>
              ) : (
                r.name
              )}
              {r.party && <span className="block text-xs font-normal text-ink-sub sm:hidden">{r.party}</span>}
            </th>
            {hasParty && <td className="hidden py-2 pl-3 sm:table-cell">{r.party}</td>}
            <td className="hidden py-2 pl-3 md:table-cell" aria-hidden="true">
              <span className="block h-2.5 rounded-full bg-sea" style={{ width: `${(r.votes / max) * 100}%` }} />
            </td>
            <td className="py-2 pl-2 text-right tabular-nums">{formatVotes(r.votes)}</td>
            <td className="whitespace-nowrap py-2 pr-2 text-right">{r.won ? '当選' : '落選'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const SCALE = 9000;

/** 1回の選挙の得票の散らばり。点1つが候補者1人。縦線が、当選した人の最少得票 */
export function VoteSpread({ e }: { e: PastElection }) {
  const { last } = border(e);
  const pos = (v: number) => `${(v / SCALE) * 100}%`;
  return (
    <span className="relative block h-9 rounded-lg bg-surface" aria-hidden="true">
      {e.results.map((r) => (
        <span
          key={r.name}
          className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-night ${r.won ? 'bg-sea' : 'bg-white'}`}
          style={{ left: pos(r.votes) }}
        />
      ))}
      <span className="absolute inset-y-0 w-0.5 bg-no" style={{ left: pos(last.votes) }} />
    </span>
  );
}

/** 議員・立候補予定者のページに出す、その人のこれまでの市議選 */
export function PastResultsList({ id, byPartyNote }: { id: string; byPartyNote?: string }) {
  const list = pastResults(id);
  if (list.length === 0) return null;
  return (
    <div>
      <h3 className="font-bold">これまでの市議選（2007年から）</h3>
      <ul className="mt-2 border-t border-line text-[15px]">
        {list.map(({ election: e, result: r }) => {
          const party = r.party || (e.year === 2025 ? byPartyNote : '');
          return (
            <li key={e.year} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-line-weak py-2 sm:grid-cols-[12em_1fr_auto_7.5em]">
              <Link href={electionPath(e)} className="link font-bold">
                {e.year}年{e.general ? '' : ' 補欠選挙'}
              </Link>
              <span className="row-start-2 text-sm text-ink-sub sm:row-start-auto sm:text-[15px]">{party || '党派の記載なし'}</span>
              <span className="text-right tabular-nums">{formatVotes(r.votes)}票</span>
              <span className="row-start-2 whitespace-nowrap text-right text-sm sm:row-start-auto sm:text-[15px]">
                {r.won ? '当選' : '落選'}（{r.rank}位）
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-ink-sub">
        党派は選挙のときの表記で、いまの所属とは違うことがあります。補欠選挙は1人だけを選ぶ選挙なので、得票を一般選挙と比べることはできません。得票の小数は、同じ名字などで分けられた票（按分票）によるものです。
      </p>
    </div>
  );
}
