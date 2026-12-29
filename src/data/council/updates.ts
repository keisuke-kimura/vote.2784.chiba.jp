// サイトの更新履歴。新しいものを上に足す（/updates とトップの「最近の更新」に出る）。
// 見る人に関係のある変更だけを書く。載せていた内容の誤りを直したときは、必ず「訂正」として残す
export type UpdateKind = '情報' | '訂正' | '機能';

export interface SiteUpdate {
  date: string; // 本番に出した日（YYYY-MM-DD）
  kind: UpdateKind;
  text: string;
  href?: string;
}

export const siteUpdates: SiteUpdate[] = [
  { date: '2026-12-30', kind: '情報', text: '立候補予定者に、橋本直久さん（日本誠真会）、左近りょうさん（無所属）、林しょうたさんの新人3人を追加しました。', href: '/candidates' },
  { date: '2026-12-28', kind: '情報', text: '過去の選挙結果のページを作りました。2007年からの市議選5回と補欠選挙3回の全候補者の得票と、1937年からの投票率を載せています。議員・立候補予定者のページにも、これまでの市議選の結果を足しました。', href: '/elections' },
  { date: '2026-12-25', kind: '情報', text: '議員ページの一般質問に、何を聞き、市がどう答えたかの短いまとめを付けました（令和5年第2回〜令和8年第3回の11会期分）。', href: '/members' },
  { date: '2026-12-25', kind: '機能', text: '立候補予定者を、名前、新人・現職、政党で絞り込めるようにしました。', href: '/candidates' },
  { date: '2026-12-25', kind: '情報', text: '公明党の公認候補9人の根拠を、9人全員の名前が載った一覧に差し替えました。', href: '/candidates' },
  { date: '2026-12-25', kind: '情報', text: '鈴木いくおさんの2027年の選挙を「確認中」から「表明なし」に変え、分かっていることを書きました。', href: '/members/m19' },
  { date: '2026-12-24', kind: '情報', text: '立候補予定者に、公明党の公認候補9人（現職8人、新人の横田豊子さん）を追加しました。', href: '/candidates' },
  { date: '2026-12-24', kind: '情報', text: '林としのりさんの2027年の選挙を、報道をもとに「県議選に立候補予定」に変えました。', href: '/members/m23' },
  { date: '2026-12-24', kind: '情報', text: '鈴木いくおさんの2027年の選挙を「確認中」に変え、理由を載せました。', href: '/members/m19' },
  { date: '2026-12-22', kind: '訂正', text: '日本共産党の議員5人の政務活動費を「掲載されていません」と表示していましたが、誤りでした。会派としてまとめて報告された金額を載せました。', href: '/members/m36#expenses' },
  { date: '2026-12-22', kind: '情報', text: '議員一覧の「2027年の選挙」の「未確認」を、意味が伝わるように「表明なし」に変え、調べた日を書きました。', href: '/members' },
  { date: '2026-12-22', kind: '情報', text: '立候補予定者に、そぶあすかさん（新人・無所属）を追加しました。', href: '/candidates/n05' },
  { date: '2026-12-22', kind: '情報', text: '大沢たかのりさんの2027年の選挙を「確認中」に変え、理由を載せました。', href: '/members/m01' },
  { date: '2026-12-22', kind: '機能', text: '新人の立候補予定者に、1人ずつのページを作りました。現職の議員ページには「2027年の立候補」の欄を足しました。', href: '/candidates' },
  { date: '2026-12-22', kind: '機能', text: '「議案で比べる」の出題を、市の議案・市の陳情・国への意見書が4：4：2になるように変えました。', href: '/match' },
  { date: '2026-12-21', kind: '情報', text: '2026年12月18日に議決された39件の賛否を追加しました。', href: '/votes' },
  { date: '2026-12-18', kind: '情報', text: '立候補予定者のページを公開しました（この時点で14人）。', href: '/candidates' },
  { date: '2026-12-18', kind: '機能', text: '実際の議案に答えて、会派・議員の投票と見比べる「議案で比べる」を公開しました。', href: '/match' },
  { date: '2026-12-18', kind: '機能', text: 'テーマから探すページと、地域から探すページを公開しました。', href: '/themes' },
  { date: '2026-12-18', kind: '情報', text: '船橋市と市議会のしくみを説明するページを公開しました。', href: '/guide' },
  { date: '2026-12-18', kind: '情報', text: '議案のページに、どんな議案かの短い説明を足しました。', href: '/votes' },
  { date: '2026-12-17', kind: '機能', text: 'サイトのトップを2027年の市議選に切り替えました。2025年の市長選挙のページは、記録として残しています。', href: '/archive/mayor-2025' },
  { date: '2026-12-15', kind: '情報', text: '現職議員のページと、議案ごとの賛否のページを公開しました。', href: '/members' },
];

/** 日付ごとにまとめる（並びは元の順のまま） */
export function updatesByDate(list: SiteUpdate[] = siteUpdates) {
  const map = new Map<string, SiteUpdate[]>();
  for (const u of list) map.set(u.date, [...(map.get(u.date) ?? []), u]);
  return [...map.entries()];
}

export function formatDate(d: string) {
  const [y, m, day] = d.split('-').map(Number);
  return `${y}年${m}月${day}日`;
}
