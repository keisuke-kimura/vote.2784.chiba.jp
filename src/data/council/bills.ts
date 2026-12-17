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
