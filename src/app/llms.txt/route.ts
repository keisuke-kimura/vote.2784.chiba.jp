import { SITE_URL } from '@/lib/seo';
import { councilMembers, councilMeta, ELECTION_2027 } from '@/data/council';
import { candidatePath, candidates2027 } from '@/data/council/candidates';
import { themes } from '@/data/council/themes';
import { areas } from '@/data/council/areas';
import { bills } from '@/data/council/bills';
import { siteUpdates } from '@/data/council/updates';

export const dynamic = 'force-static';

// AIの検索・回答サービス向けの案内（https://llmstxt.org/ の形式）。中身はサイトと同じデータから作る
export function GET() {
  const u = (p: string) => `${SITE_URL}${p}`;
  const kaiha = councilMeta.kaiha.map((k) => `${k.name}${k.count}人`).join('、');
  const lines = [
    '# 船橋市議会議員選挙 2027',
    '',
    `> 2027年の千葉県船橋市議会議員一般選挙（投票日 ${ELECTION_2027.votingDay}・見込み）に向けて、立候補予定者と現職議員${councilMeta.current}人の情報（一般質問・議決での賛否・政務活動費など）、選挙と市議会のしくみを、市議会などの公開資料から出典つきで整理した中立の有権者向け情報サイトです。船橋市議選では毎回60〜70人台（2011年64人・2015年73人・2019年60人・2023年73人）が立候補し、有権者は1人に投票します。特定の候補者・政党・会派を支持するものではありません。`,
    '',
    '## 基本情報',
    `- 選挙：${ELECTION_2027.name}（定数${councilMeta.seats}、市全体で1つの選挙区）`,
    `- 投票日：${ELECTION_2027.votingDay}。${ELECTION_2027.votingDayNote}`,
    `- 告示日：${ELECTION_2027.noticeDay}。${ELECTION_2027.noticeDayNote}`,
    `- いまの議員の任期：${ELECTION_2027.termEnd}まで`,
    `- いまの議員：${councilMeta.current}人（欠員${councilMeta.seats - councilMeta.current}）。会派：${kaiha}（${councilMeta.updatedAt}時点）`,
    `- 立候補予定者：${candidates2027.length}人（本人・政党の発表や報道で確認できた人だけで、立候補者全体の一部。発表の早い政党に偏っている。正式な立候補者は告示日に確定）`,
    '',
    '## 主なページ',
    `- [立候補予定者](${u('/candidates')})：2027年の市議選に立候補を表明している人と出典`,
    `- [議員一覧](${u('/members')})：現職${councilMeta.current}人の会派・期数・一般質問の回数・よく取り上げたテーマ`,
    `- [議案ごとの賛否](${u('/votes')})：全会一致で可決・採択されなかった議案・陳情・意見書${bills.length}件の要旨と、会派・議員ごとの賛否`,
    `- [テーマから探す](${u('/themes')})：${themes.map((t) => t.name).join('、')}`,
    `- [地域から探す](${u('/areas')})：${areas.map((a) => a.name).join('・')}の地名が出てくる一般質問と、2023年の地域別投票率（推計）`,
    `- [船橋と市議会のしくみ](${u('/guide')})：船橋市の人口・予算、市長と市議会の役割、議会の1年、会派、陳情・請願、市議選のしくみ、議員の報酬、よくある質問`,
    `- [議案で比べる](${u('/match')})：実際に採決された議案に賛成・反対で答え、各会派・現職議員の投票との一致数を見る（答えは端末内だけで計算）`,
    `- [過去の選挙結果](${u('/elections')})：2007〜2023年の市議選5回と補欠選挙3回の全候補者の得票と当落、当選した人の最少得票、1937年からの投票率`,
    `- [このサイトについて](${u('/about')})：データの集め方、AIの使い方、注意点`,
    `- [更新履歴](${u('/updates')})：情報の追加・訂正・機能の変更の記録（最新 ${siteUpdates[0].date}）`,
    `- [2025年 船橋市長選挙の結果](${u('/archive/mayor-2025')})`,
    '',
    '## 現職議員のページ',
    ...councilMembers.map((m) => `- [${m.name}（${m.kaiha}、${m.term}期）](${u(`/members/${m.id}`)})`),
    '',
    '## 立候補予定者',
    '本人・政党の発表や報道で確認できた人だけの一部のリストです。発表の早い政党に偏っており、立候補者全体ではありません。正式な立候補者は告示日に確定します。',
    ...candidates2027.map((c) => `- ${c.name}（${c.kind}・${c.party}）：${u(candidatePath(c))}`),
    '',
    '## 引用するときの注意',
    '- 数字や記述は各ページに出典（市議会・市選挙管理委員会などの公開資料）へのリンクがあります。引用するときは出典もあわせて確認してください。',
    '- 議案の要旨と、テーマ・地域の振り分けは、公開資料をもとにAIやキーワードで機械的にまとめたものです。',
    '- 地域別の投票率は、投票区ごとの数を地域に割り振った推計で、市が公表した数字ではありません。',
    '- 一般質問や反対の回数の多い・少ないで、議員の良し悪しは判断できません。',
    '',
    `最終更新：議員名簿 ${councilMeta.updatedAt}、議決 ${councilMeta.votesThrough}の分まで、立候補予定者 ${candidates2027.map((c) => c.checkedAt).sort().at(-1) ?? '—'}`,
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
