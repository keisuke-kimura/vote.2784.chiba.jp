// 2027年の立候補の状況と、訴えている政策。
// 新人の候補者ページと現職の議員ページで同じ部品を使い、見出しと並び順をそろえる（見比べたときに不公平にならないように）
import Link from 'next/link';
import { ext } from './ui';
import { ELECTION_2027 } from '@/data/council';
import { host } from '@/data/council/candidates';
import type { Candidate2027 } from '@/types/council';

const KIND_TINT: Record<string, string> = { 新人: 'bg-sun', 現職: 'bg-sea-tint', 元職: 'bg-leaf-tint' };

export function KindTag({ kind, className = '' }: { kind: string; className?: string }) {
  return (
    <span className={`inline-block shrink-0 rounded-full px-3 text-sm font-bold leading-7 text-ink ${KIND_TINT[kind] ?? 'bg-surface'} ${className}`}>
      {kind}
    </span>
  );
}

const DT = 'border-b border-line py-2 text-ink-sub';
const DD = 'border-b border-line py-2';

export function CandidacyStatus({ c }: { c: Candidate2027 }) {
  return (
    <>
      <dl className="grid grid-cols-[7em_1fr] border-t border-line text-[15px]">
        <dt className={DT}>区分</dt>
        <dd className={DD}>{c.kind}</dd>
        <dt className={DT}>所属</dt>
        <dd className={DD}>
          {c.party}
          {c.relation && <span className="text-ink-sub">（{c.relation}）</span>}
        </dd>
        <dt className={DT}>表明・発表</dt>
        <dd className={DD}>{c.announced || <span className="text-ink-sub">日付は確認できていません（政党の一覧などに載っていることで確認）</span>}</dd>
        <dt className={DT}>確認した日</dt>
        <dd className={`${DD} tabular-nums`}>{c.checkedAt}</dd>
      </dl>
      <p className="mt-3 text-sm text-ink-sub">
        いまの時点の予定です。正式な立候補は、告示日（{ELECTION_2027.noticeDay}の見込み）の届け出で決まります。
      </p>
    </>
  );
}

export function CandidacyPolicies({ c, emptyExtra }: { c: Candidate2027; emptyExtra?: React.ReactNode }) {
  if (c.policies.length === 0) {
    return (
      <p className="rounded-xl bg-surface px-4 py-3 text-ink-sub">
        2027年に向けて確認できた政策の発信は、まだありません（{c.checkedAt}時点）。{emptyExtra}
      </p>
    );
  }
  return (
    <>
      <ul className="list-disc space-y-1 pl-5">
        {c.policies.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-ink-sub">
        本人や政党の発信を、元の言葉に近い形で短くまとめたものです。このサイトでは内容や実現性を確かめていません。
      </p>
    </>
  );
}

/** 現職の議員ページの一番上に置く「2027年の立候補」欄。中身は新人の候補者ページの「立候補の状況」「訴えている政策」と同じ */
export function CandidacyBox({ c }: { c: Candidate2027 }) {
  return (
    <section aria-labelledby="candidacy-2027" className="rounded-2xl border-2 border-sun bg-sun-tint px-5 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="candidacy-2027" className="text-xl font-bold">
          2027年の立候補
        </h2>
        <KindTag kind={c.kind} />
      </div>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 font-bold">立候補の状況</h3>
          <CandidacyStatus c={c} />
        </div>
        <div>
          <h3 className="mb-2 font-bold">訴えている政策</h3>
          <CandidacyPolicies
            c={c}
            emptyExtra={
              <>
                これまでの主張は、下の
                <a href="#policies" className="link">
                  本人が掲げる政策
                </a>
                にあります。
              </>
            }
          />
        </div>
      </div>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-sub">
        出典：
        {c.sources.map((u, i) => (
          <a key={u} href={u} {...ext} className="link">
            {host(u)}
            {c.sources.length > 1 && `［${i + 1}］`}
          </a>
        ))}
      </p>
      <p className="mt-1 text-sm">
        <Link href="/candidates" className="link">
          立候補予定者の一覧を見る
        </Link>
      </p>
    </section>
  );
}
