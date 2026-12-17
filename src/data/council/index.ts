// 生成データ（scripts/build-council-data.py）の読み込み口。JSON は手で編集しない。
import membersJson from './members.json';
import voteItemsJson from './vote-items.json';
import metaJson from './meta.json';
import type { CouncilMember, CouncilMemberSummary, CouncilMeta, VoteItem } from '@/types/council';

export const councilMembers = membersJson as CouncilMember[];
export const voteItems = voteItemsJson as VoteItem[];
export const councilMeta = metaJson as CouncilMeta;

export const ELECTION_2027 = {
  name: '船橋市議会議員一般選挙',
  // 統一地方選特例法による見込み。市選管の正式告示が出たら確定値に更新する
  votingDay: '2027年4月25日（日）',
  votingDayNote: '見込み（統一地方選挙の特例法による。市選挙管理委員会の正式な告示前）',
  noticeDay: '2027年4月18日（日）',
  noticeDayNote: '推定（市選挙管理委員会の発表前）',
  termEnd: '2027年4月30日',
  briefing: '2027年1月22日（金）',
} as const;

export function getMember(id: string): CouncilMember | undefined {
  return councilMembers.find((m) => m.id === id);
}

export function toSummary(m: CouncilMember): CouncilMemberSummary {
  return {
    id: m.id,
    name: m.name,
    kana: m.profile.kana,
    kaiha: m.kaiha,
    kaihaRep: m.kaihaRep,
    term: m.term,
    birthYear: m.birthYear,
    role: m.role,
    photo: m.photo,
    questionCount: m.generalQuestions.count,
    differs: m.votes.differs,
    status2027: m.status2027.status,
  };
}

/** 2027年4月25日時点の満年齢の目安（生年のみ判明のため「〜歳前後」で表示する） */
export function ageAt2027(birthYear: number | null): number | null {
  return birthYear ? 2027 - birthYear : null;
}

/**
 * 会派ごとの色（トップの議席図でのみ使う）。デジタル庁デザインシステムの基本色から、
 * 政党のイメージカラーを連想させにくい組み合わせを選んでいる。
 */
export const KAIHA_SEAT_COLORS: Record<string, string> = {
  市民民主連合: '#0066be', // light-blue-800
  公明党: '#5c10be', // purple-800
  結: '#197a4b', // green-800
  清風会: '#c74700', // orange-800
  日本共産党: '#006f83', // cyan-900
  飛翔: '#507500', // lime-900
  市政会: '#8b008b', // magenta-900
  無所属: '#7f7f7f', // solid-gray-500
};
