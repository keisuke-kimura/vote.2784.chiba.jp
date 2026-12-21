// 議案ごとの賛否（scripts/build-council-data.py が生成する bills.json）。
// 約1.9MB あるため、サーバーコンポーネントからのみ読み込む（クライアントには BillSummary だけ渡す）。
import billsJson from './bills.json';
import type { Bill, BillSummary } from '@/types/council';

export const bills = billsJson as Bill[];

export function getBill(slug: string): Bill | undefined {
  return bills.find((b) => b.slug === slug);
}

export function toBillSummary(b: Bill): BillSummary {
  return {
    slug: b.slug,
    session: b.session,
    date: b.date,
    kind: b.kind,
    no: b.no,
    title: b.title,
    result: b.result,
    yesCount: b.yesCount,
    noCount: b.noCount,
    noKaiha: b.noKaiha,
    summary: b.summary,
  };
}

/** 可決・採択など「通った」結果か */
export function isPassed(result: string): boolean {
  return ['可決', '採択', '採択送付', '認定', '同意', '異議なし', '撤回承認'].includes(result);
}

/** 無所属(はまの太郎) → はまの太郎（無所属） */
export function kaihaLabel(k: string): string {
  const m = k.match(/^無所属\((.+)\)$/);
  return m ? `${m[1]}（無所属）` : k;
}

/** 議員ページの「議決での投票」の区分。撤回の承認は議案の中身への賛否ではないので分ける */
export type VoteGroup = 'mayor' | 'withdraw' | 'motion' | 'petition';
export const VOTE_GROUP_LABEL: Record<VoteGroup, string> = {
  mayor: '市長提出の議案・認定・諮問',
  withdraw: '議案の撤回の承認',
  motion: '議員提出の議案（意見書など）',
  petition: '請願・陳情（採択するか）',
};

export function voteGroup(b: Pick<Bill, 'kind' | 'result'>): VoteGroup {
  if (b.result === '撤回承認') return 'withdraw';
  if (['議案', '認定', '諮問'].includes(b.kind)) return 'mayor';
  if (b.kind === '発議案') return 'motion';
  return 'petition';
}

export type VoteBreakdownRow = { group: VoteGroup; total: number; yes: number; no: number; other: number };

/** 議員ごとに、区分別の賛成・反対・それ以外（欠席・退席・除斥・議長）の件数を数える */
export function voteBreakdown(memberId: string): VoteBreakdownRow[] {
  const rows = new Map<VoteGroup, VoteBreakdownRow>();
  for (const b of bills) {
    const v = b.votes.find((x) => x.id === memberId);
    if (!v) continue;
    const g = voteGroup(b);
    const r = rows.get(g) ?? { group: g, total: 0, yes: 0, no: 0, other: 0 };
    r.total += 1;
    if (v.vote === '賛成') r.yes += 1;
    else if (v.vote === '反対') r.no += 1;
    else r.other += 1;
    rows.set(g, r);
  }
  return (['mayor', 'withdraw', 'motion', 'petition'] as VoteGroup[]).flatMap((g) => (rows.has(g) ? [rows.get(g)!] : []));
}
