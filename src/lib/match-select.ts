// 「議案で比べる」の出題を選ぶ機械的なルール（人の判断は入れない）。
// - 区分ごとの割合を決める：市長提出の議案 4・市の暮らしの請願陳情 4・国への意見書 2
// - 各区分の中では、賛否の差が小さい順（同じなら新しい順）
// - 似た件名（同じテーマの陳情と意見書など）は続けて出さない
// クライアントとサーバーの両方から使う。

export type MatchCategory = 'mayor' | 'local' | 'national';

export const CATEGORY_LABEL: Record<MatchCategory, string> = {
  mayor: '市長提出の議案',
  local: '市の暮らしの請願・陳情',
  national: '国への意見書',
};

/** 区分の割合（合計10）と、問題を並べる順番 */
const WEIGHT: Record<MatchCategory, number> = { mayor: 4, local: 4, national: 2 };
const PATTERN: MatchCategory[] = ['mayor', 'local', 'mayor', 'local', 'national'];

/** 件名がこの文字数以上つながって同じなら「似た件名」とみなす */
const SIMILAR_LEN: Record<MatchCategory, number> = { mayor: 8, local: 9, national: 6 };

const NATIONAL = /意見書|国に|国へ|政府|国会|法案|法の|条約/;

export function matchCategory(kind: string, title: string): MatchCategory {
  if (['議案', '認定', '諮問'].includes(kind)) return 'mayor';
  if (kind === '発議案' || NATIONAL.test(title)) return 'national';
  return 'local';
}

/** 年度や「陳情」「意見書」などを除いた件名（似ているかの判定用） */
export function normalizeTitle(t: string): string {
  let s = t.replace(/令和\d+年度|令和\d+年|平成\d+年度|第\d+期|第\d+次|第\d+号/g, '').replace(/[「」『』（）()“”"・、。\s]/g, '');
  for (const w of ['の一部を改正する', 'の制定', '条例', '陳情書', '陳情', '請願書', '請願', '意見書', '決議', 'の提出', 'を求める', 'に関する', 'について', '船橋市', '千葉県', 'ことを', 'に対し', '国に', '提出']) {
    s = s.split(w).join('');
  }
  return s;
}

/** 2つの文字列で、続けて一致する最長の文字数 */
function longestCommon(a: string, b: string): number {
  let best = 0;
  const prev = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? diag + 1 : 0;
      if (prev[j] > best) best = prev[j];
      diag = tmp;
    }
  }
  return best;
}

/** 件名（年度などを除いたもの）がまったく同じ議案は、賛否の差が小さい・新しいほうを1つだけ残す */
export function dedupeSameTitle<T extends Selectable>(list: T[]): T[] {
  const best = new Map<string, T>();
  for (const b of list) {
    const key = `${b.cat}:${b.nt}`;
    const cur = best.get(key);
    if (!cur || byDivided(b, cur) < 0) best.set(key, b);
  }
  return list.filter((b) => best.get(`${b.cat}:${b.nt}`) === b);
}

export type Selectable = { slug: string; cat: MatchCategory; nt: string; gap: number; date: string };

const byDivided = (a: Selectable, b: Selectable) => a.gap - b.gap || b.date.localeCompare(a.date);

/**
 * 候補から want 件を選ぶ。already は出題済み（似た件名の判定に使い、選び直さない）。
 * 割合どおりに取れない区分があれば、ほかの区分で埋める。
 */
export function selectQuestions<T extends Selectable>(candidates: T[], want: number, already: T[] = []): T[] {
  const used = new Set(already.map((b) => b.slug));
  const picked: T[] = [];
  const chosen: Selectable[] = [...already];
  const similar = (b: T) => chosen.some((x) => x.cat === b.cat && longestCommon(x.nt, b.nt) >= SIMILAR_LEN[b.cat]);

  const lists = new Map<MatchCategory, T[]>();
  for (const b of [...candidates].sort(byDivided)) {
    if (used.has(b.slug)) continue;
    lists.set(b.cat, [...(lists.get(b.cat) ?? []), b]);
  }
  const cats = PATTERN.filter((c, i) => lists.has(c) && PATTERN.indexOf(c) === i);
  const total = cats.reduce((s, c) => s + WEIGHT[c], 0);
  const quota = new Map(cats.map((c) => [c, Math.round((want * WEIGHT[c]) / total)]));
  const count = new Map<MatchCategory, number>();

  const take = (c: MatchCategory, allowSimilar: boolean) => {
    const list = lists.get(c) ?? [];
    const i = list.findIndex((b) => allowSimilar || !similar(b));
    if (i < 0) return false;
    const [b] = list.splice(i, 1);
    picked.push(b);
    chosen.push(b);
    count.set(c, (count.get(c) ?? 0) + 1);
    return true;
  };

  // 1. 割合と並び順のとおりに、似た件名を避けて選ぶ
  for (let guard = 0; picked.length < want && guard < want * PATTERN.length; guard++) {
    const c = PATTERN[guard % PATTERN.length];
    if (!lists.has(c) || (count.get(c) ?? 0) >= (quota.get(c) ?? 0)) continue;
    take(c, false);
  }
  // 2. 足りなければ、区分を問わず似た件名を避けて埋め、それでも足りなければ似た件名も使う
  for (const allowSimilar of [false, true]) {
    for (let progress = true; picked.length < want && progress; ) {
      progress = false;
      for (const c of cats) if (picked.length < want && take(c, allowSimilar)) progress = true;
    }
  }
  return picked;
}
