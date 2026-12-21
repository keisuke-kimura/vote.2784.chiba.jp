import candidatesJson from './candidates.json';
import type { Candidate2027 } from '@/types/council';

export const candidates2027 = candidatesJson as Candidate2027[];

/** 1人につきページは1つ。現職は議員ページ、それ以外（新人・元職）は候補者ページ */
export function candidatePath(c: Candidate2027) {
  return c.memberId ? `/members/${c.memberId}` : `/candidates/${c.id}`;
}

/** 候補者ページを持つ人（新人・元職） */
export const candidatesWithPage = candidates2027.filter((c) => !c.memberId);

export function getCandidate(id: string) {
  return candidatesWithPage.find((c) => c.id === id);
}

export function candidateForMember(memberId: string) {
  return candidates2027.find((c) => c.memberId === memberId);
}

/** 本人・党の発信のURLを、見出しに使える短い名前にする */
export function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
