// 2027年 船橋市議会議員選挙：現職議員データの型
// 生成元: scripts/build-council-data.py（research/2027-city-council の CSV・md）

export interface ProfileLine {
  text: string;
  depth: number;
}

export interface ProfileSource {
  n: number;
  label: string;
  url: string | null;
}

export interface CouncilMemberProfile {
  kana: string;
  summary: ProfileLine[];
  career: ProfileLine[];
  policies: ProfileLine[];
  activities: ProfileLine[];
  news: ProfileLine[];
  election2027: ProfileLine[];
  links: { label: string; url: string }[];
  sources: ProfileSource[];
}

export interface GeneralQuestion {
  session: string; // 例: R8-3
  date: string;
  minutes: string;
  topics: string[];
  cancelled: boolean;
  source: string;
  digest?: QuestionDigest; // 市議会だよりをもとにした、質問と市の答えの要旨（まとめた会期だけ）
}

export interface QuestionDigest {
  issue: number; // 市議会だよりの号
  url: string;
  items: { title: string; question: string; answer: string; page: number }[]; // 空なら市議会だよりに掲載なし
}

export interface MemberVote {
  item: number; // vote-items.json の index
  vote: string; // 賛成 / 反対 / 退席 など
  differs: boolean; // 会派の態度と異なる
}

export interface VoteItem {
  session: string;
  date: string;
  kind: string;
  no: string;
  title: string;
  result: string;
  unanimous: boolean;
  source: string;
  slug: string; // /votes/[slug]
}

/** 議案ごとの賛否ページ用（全会一致で可決・採択された案件を除く） */
export interface BillVote {
  id: string | null; // 現職でない議員は null
  name: string;
  kaiha: string; // 議決当時の会派
  vote: string; // 賛成 / 反対 / 欠席 / 退席 / 除斥 / 議長（表決権なし）
  differs: boolean;
}

export interface Bill extends VoteItem {
  pdf: string | null;
  submitter: string;
  yesKaiha: string[];
  noKaiha: string[];
  yesCount: number;
  noCount: number;
  votes: BillVote[];
  summary: string | null; // 公式の原文（議案の概要・発議案本文・陳情文書表など）をもとにした要旨
  summarySource: { url: string; kind: string } | null;
}

/** 一覧（クライアント）に渡す軽量版 */
export type BillSummary = Pick<
  Bill,
  'slug' | 'session' | 'date' | 'kind' | 'no' | 'title' | 'result' | 'yesCount' | 'noCount' | 'noKaiha' | 'summary'
>;

export interface ActivityExpense {
  year: string;
  unit: string;
  granted: number | null;
  spent: number | null;
  remaining: number | null;
  breakdown: string;
  note: string;
  source: string;
}

export interface CouncilMember {
  id: string;
  name: string;
  kaiha: string;
  kaihaRep: boolean;
  term: number | null;
  birthYear: number | null;
  committees: string;
  role: string;
  website: string | null;
  photo: string | null; // 利用許諾を得た写真がある場合のみ
  election: {
    label: string;
    votes: string;
    rank: number | null;
    party: string;
    status: string;
  } | null;
  generalQuestions: {
    count: number | null;
    sessions: number | null;
    topicCount: number | null;
    themes: string;
    note: string;
    list: GeneralQuestion[];
  };
  votes: {
    target: number | null;
    against: number | null;
    againstMayor: number | null;
    againstMotion: number | null;
    againstPetition: number | null;
    differs: number | null;
    absent: number | null;
    list: MemberVote[];
  };
  expenses: ActivityExpense[];
  profile: CouncilMemberProfile;
  status2027: Status2027;
  themes: { slug: string; count: number }[]; // 一般質問でよく取り上げたテーマ（上位4つ）
}

export interface Status2027 {
  status: '市議選に立候補予定' | '県議選に立候補予定' | '確認中' | '不明';
  basis: string;
  source: string | null;
  checkedAt?: string; // 全体の調査日より後に個別に確かめた人の、確認日
}

/** 一覧ページ（クライアント）に渡す軽量版 */
export type CouncilMemberSummary = Pick<
  CouncilMember,
  'id' | 'name' | 'kaiha' | 'kaihaRep' | 'term' | 'birthYear' | 'role' | 'photo'
> & {
  kana: string;
  questionCount: number | null;
  questionSessions: number | null;
  differs: number | null;
  status2027: Status2027['status'];
  themes: { slug: string; name: string; count: number }[]; // 一般質問でよく取り上げたテーマ（上位3つ）
};

export interface CouncilMeta {
  updatedAt: string;
  seats: number;
  current: number;
  kaiha: { name: string; count: number }[];
  sessionsInTerm: number;
  unanimousCount: number; // 今任期で全会一致だった議決の件数
  statusCheckedAt: string; // 現職の2027年の出馬・引退の表明を最後に調べた日
  votesThrough: string; // 議決データの最新の議決日
  themeTopicsTotal: number;
  themeUnclassified: number;
}

/** 2027年の立候補予定者（本人・政党の発表や報道で確認できた人だけ） */
export type Candidate2027 = {
  id: string; // 新人は n01 形式、現職は議員ID（m01 形式）
  name: string;
  alias: string; // 「平野ひろ子」のような別の表記
  kana: string;
  kind: string; // 現職 / 新人 / 元職
  memberId: string | null;
  party: string;
  relation: string; // 公認・推薦など
  age: string;
  career: string;
  policies: string[];
  announced: string;
  sources: string[];
  links: string[];
  checkedAt: string;
};
