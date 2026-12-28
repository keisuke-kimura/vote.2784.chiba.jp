import json from './elections.json';

export interface ElectionResult {
  rank: number;
  name: string; // 開票結果での表記
  party: string; // 開票結果に載っていないときは空
  votes: number;
  won: boolean;
  person: string; // いまの議員（mNN）か立候補予定者（nNN）のID。該当しなければ空
}

export interface ElectionSummary {
  general: boolean;
  date: string;
  seats: number;
  candidates: number;
  voters: number;
  turnout: number;
}

export interface PastElection extends ElectionSummary {
  year: number;
  source: string;
  results: ElectionResult[];
}

const data = json as { history: ElectionSummary[]; elections: PastElection[] };

/** 1937年からの一般選挙（古い順） */
export const generalHistory = data.history.filter((h) => h.general);
/** 候補者ごとの得票がある一般選挙（新しい順） */
export const generalElections = data.elections.filter((e) => e.general);
/** 市長選と同じ日にあった補欠選挙（新しい順） */
export const byElections = data.elections.filter((e) => !e.general);

export const OVERVIEW_URL = 'https://www.city.funabashi.lg.jp/assembly/004/003/p114299_d/fil/11.pdf';

export const getGeneralElection = (year: string) => generalElections.find((e) => String(e.year) === year);

export const formatVotes = (v: number) => v.toLocaleString('ja-JP', { maximumFractionDigits: 3 });

/** 当選した人の最少得票と、次点 */
export function border(e: PastElection) {
  return { last: e.results[e.seats - 1], next: e.results[e.seats] };
}

export const personPath = (id: string) => (id.startsWith('m') ? `/members/${id}` : `/candidates/${id}`);

export const electionPath = (e: PastElection) => (e.general ? `/elections/${e.year}` : `/elections/by-elections#y${e.year}`);

/** その人の、過去の市議選の結果（新しい順） */
export function pastResults(id: string) {
  return data.elections.flatMap((e) => e.results.filter((r) => r.person === id).map((r) => ({ election: e, result: r })));
}

export function jpDate(d: string) {
  const [y, m, day] = d.split('-').map(Number);
  return `${y}年${m}月${day}日`;
}
