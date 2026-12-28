import type { Metadata } from 'next';
import Link from 'next/link';
import { seo } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { KaihaDot, PageHeader, Section, ext } from '@/components/council/ui';
import { BillFlow, TwoRepresentatives } from '@/components/council/GuideDiagrams';
import { councilMeta, ELECTION_2027 } from '@/data/council';

export const metadata: Metadata = seo(
  '船橋と市議会のしくみ - 船橋市議会議員選挙 2027',
  '船橋市はどんな街か、市長と市議会の役割、議会の1年の流れ、会派、陳情・請願、市議選のしくみ、議員の報酬を、市の公開資料をもとにまとめています。',
);

// 数字はすべて research/2027-city-council/guide/facts.md（2026-12-18確認）による
const SRC = {
  population: 'https://www.city.funabashi.lg.jp/shisei/toukei/003/p024069.html',
  census: 'https://www.pref.chiba.lg.jp/toukei/press/2026/documents/r7sichousonbetu.pdf',
  overview: 'https://www.city.funabashi.lg.jp/shisei/toukei/002/p018289.html',
  chukaku: 'https://www.city.funabashi.lg.jp/shisei/shoukai/005/p020397.html',
  budget: 'https://www.city.funabashi.lg.jp/shisei/zaisei/001/p144524.html',
  mayor: 'https://www.city.funabashi.lg.jp/shisei/shoukai/001/p004832.html',
  councilOverview: 'https://www.city.funabashi.lg.jp/assembly/004/003/p114299.html',
  petition: 'https://www.city.funabashi.lg.jp/assembly/006/001/p062980.html',
  petitionDeadline: 'https://www.city.funabashi.lg.jp/assembly/012/p142613.html',
  gallery: 'https://www.city.funabashi.lg.jp/assembly/005/p008069.html',
  live: 'https://funabashi.gijiroku.com/g07_broadcasting.asp',
  result2023: 'https://www.city.funabashi.lg.jp/shisei/senkyo/007/p114955.html',
  turnoutHistory: 'https://www.city.funabashi.lg.jp/assembly/004/003/p114299_d/fil/11.pdf',
  voters: 'https://www.city.funabashi.lg.jp/shisei/senkyo/001/p046940.html',
  early2023: 'https://www.city.funabashi.lg.jp/shisei/senkyo/007/p114208.html',
  earlyRule: 'https://www.city.funabashi.lg.jp/shisei/senkyo/001/kijitsuzen.html',
  pay: 'https://www.city.funabashi.lg.jp/assembly/004/003/p114299_d/fil/2.pdf',
  activity: 'https://www.city.funabashi.lg.jp/assembly/004/001/p029583_d/fil/jourei.pdf',
};

const SPENDING = [
  { name: '民生費（福祉・子育て）', pct: 48.0, color: '#ffd23f' },
  { name: '教育費', pct: 12.9, color: '#00a3bf' },
  { name: '土木費（道路・公園など）', pct: 9.8, color: '#2ea86b' },
  { name: '公債費（借金の返済）', pct: 8.1, color: '#ff8a65' },
  { name: '衛生費（健康・ごみ）', pct: 7.7, color: '#6b8cff' },
  { name: '総務費', pct: 7.6, color: '#9a7600' },
  { name: 'その他', pct: 5.9, color: '#b3b3b3' },
];

const SESSIONS_2026 = [
  { name: '第1回定例会', from: [2, 13], to: [3, 25], note: '新年度の予算を決める' },
  { name: '第2回定例会', from: [5, 26], to: [6, 29] },
  { name: '第3回定例会', from: [8, 27], to: [10, 5], note: '前年度の決算を認定する' },
  { name: '第4回定例会', from: [11, 13], to: [12, 18] },
] as const;

const TURNOUT = [
  { year: 2007, rate: 42.32 },
  { year: 2011, rate: 38.07 },
  { year: 2015, rate: 37.16 },
  { year: 2019, rate: 34.34 },
  { year: 2023, rate: 34.73 },
];

const COMMITTEES = ['総務', '健康福祉', '市民環境経済', '建設', '文教', '広報', '予算決算'];

const FAQ: { q: string; a: string }[] = [
  {
    q: '次の船橋市議会議員選挙はいつですか？',
    a: `投票日は${ELECTION_2027.votingDay}、告示日は${ELECTION_2027.noticeDay}の見込みです。統一地方選挙の特例法による見込みで、正式には船橋市選挙管理委員会が発表します。`,
  },
  {
    q: '誰が投票できますか？',
    a: '満18歳以上の日本国民で、引き続き3か月以上船橋市内に住所がある人です。',
  },
  {
    q: '何人が当選しますか？',
    a: `定数は${councilMeta.seats}人です。市全体で1つの選挙区なので、どの地域に住んでいても、すべての候補者の中から1人を選んで投票します。`,
  },
  {
    q: '何票くらいで当選しますか？',
    a: '前回2023年は73人が立候補し、最も少ない票で当選した人は1,854票でした。選挙ごとに変わります。',
  },
  {
    q: '投票日に行けないときは？',
    a: '告示日の翌日から投票日の前日まで、期日前投票ができます。土日も投票できます。2023年の市議選では市内8か所に期日前投票所がありました。',
  },
  {
    q: '市議会議員の報酬はいくらですか？',
    a: '月額61万3千円です（議長は75万9千円、副議長は68万6千円）。ほかに期末手当があります。議会活動のための政務活動費は、議員1人あたり月8万円です。',
  },
  {
    q: '市民が議会に意見を出すことはできますか？',
    a: 'できます。陳情は誰でも書面で出せます。議員の紹介があるものを請願といいます。どちらも委員会で審査され、本会議で採択するかどうかが決まります。',
  },
];

const n = (x: number) => x.toLocaleString('ja-JP');

function Src({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} {...ext} className="link">
      {children}
    </a>
  );
}

function Stat({ label, value, unit, note, tint }: { label: string; value: string; unit?: string; note: React.ReactNode; tint: string }) {
  return (
    <div className={`flex flex-col rounded-2xl px-4 py-3 ${tint}`}>
      <dt className="text-sm text-ink-sub">{label}</dt>
      <dd className="mt-auto pt-1">
        <span className="text-[26px] font-bold leading-tight tabular-nums">{value}</span>
        {unit && <span className="ml-1 text-sm text-ink-sub">{unit}</span>}
        <span className="mt-1 block text-xs text-ink-sub">{note}</span>
      </dd>
    </div>
  );
}

const TOC = [
  ['town', '船橋ってどんな街？'],
  ['money', '市のお金'],
  ['how', '市長と市議会'],
  ['year', '市議会の1年'],
  ['kaiha', '会派とは'],
  ['petition', '陳情・請願'],
  ['election', '市議選のしくみ'],
  ['pay', '議員の報酬'],
  ['faq', 'よくある質問'],
] as const;

export default function GuidePage() {
  const dayOfYear = (m: number, d: number) => (new Date(2026, m - 1, d).getTime() - new Date(2026, 0, 1).getTime()) / 86400000;
  const maxT = 50;
  return (
    <CouncilShell current="guide" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '船橋と市議会のしくみ' }]}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        }}
      />
      <PageHeader
        title="船橋と市議会のしくみ"
        lead="投票先を考える前に知っておきたい、船橋市と市議会の基本です。数字は市などの公開資料によるもので、それぞれ出典を添えています（2026年12月18日に確認）。"
      >
        <nav aria-label="このページの内容" className="mt-5">
          <ul className="flex flex-wrap gap-2">
            {TOC.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-10 items-center rounded-full border-2 border-key px-4 text-sm font-bold text-key hover:bg-key-tint">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className={CONTAINER}>
        <Section id="town" accent="sun" title="船橋ってどんな街？">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            <Stat label="人口" value={n(654848)} unit="人" note="2026年12月1日公表（住民基本台帳）" tint="bg-sun-tint" />
            <Stat label="千葉県内の人口" value="2番目" note="千葉市の次。2025年国勢調査" tint="bg-sea-tint" />
            <Stat label="面積" value="85.62" unit="km²" note="東西約14km・南北約15km" tint="bg-leaf-tint" />
            <Stat label="中核市" value="2003" unit="年から" note="保健所など県の仕事の一部を市が担う" tint="bg-coral-tint" />
          </dl>
          <ul className="mt-5 list-disc space-y-2 pl-5">
            <li>南は東京湾に面しています。市内にはJR・京成・東武・東京メトロ・北総・東葉高速の駅があります。</li>
            <li>
              市は全域を南部・西部・中部・東部・北部の5つの地域に分けています。地域ごとの様子は
              <Link href="/areas" className="link">
                地域から探す
              </Link>
              で見られます。
            </li>
            <li>1937年に2町3村が合併して市になりました。</li>
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.population}>船橋市 住民基本台帳人口</Src>、<Src href={SRC.census}>千葉県 令和7年国勢調査 確報</Src>、
            <Src href={SRC.overview}>船橋市の概要（令和8年版）</Src>、<Src href={SRC.chukaku}>中核市について</Src>
          </p>
        </Section>

        <Section id="money" accent="leaf" title="市のお金" note="2026年度（令和8年度）の当初予算です。市議会が予算を決めます。">
          <dl className="grid grid-cols-2 gap-2 sm:max-w-[640px] sm:gap-3">
            <Stat label="一般会計" value="2,706" unit="億円" note="過去最大。前年度より5.4%増" tint="bg-leaf-tint" />
            <Stat label="国保・病院などを含む全会計" value="4,596" unit="億円" note="特別会計・企業会計を含む" tint="bg-surface" />
          </dl>
          <h3 className="mt-6 font-bold">一般会計の使いみち</h3>
          <div className="mt-3 flex h-8 max-w-[720px] overflow-hidden rounded-full border-2 border-night" aria-hidden="true">
            {SPENDING.map((s) => (
              <span key={s.name} style={{ width: `${s.pct}%`, background: s.color }} className="border-r-2 border-night last:border-r-0" />
            ))}
          </div>
          <ul className="mt-3 grid max-w-[720px] gap-x-6 gap-y-1 sm:grid-cols-2">
            {SPENDING.map((s) => (
              <li key={s.name} className="flex items-center gap-2">
                <span className="size-3.5 shrink-0 rounded-full border-2 border-night" style={{ background: s.color }} aria-hidden="true" />
                <span className="min-w-0 flex-1">{s.name}</span>
                <span className="font-bold tabular-nums">{s.pct.toFixed(1)}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-4">福祉・子育てに使う民生費が半分近くを占めます。議会そのものにかかる費用（議会費）は約10億円で、一般会計の0.4%ほどです。</p>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.budget}>船橋市 令和8年度 当初予算</Src>（構成比は<Src href={SRC.overview}>船橋市の概要</Src>）
          </p>
        </Section>

        <Section id="how" accent="sea" title="市長と市議会" note="国の政治（議院内閣制）とちがい、市では市長と議員を、市民が別々の選挙で選びます（二元代表制）。">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
            <TwoRepresentatives className="h-auto w-full max-w-[560px]" />
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>市長</strong>は市役所を動かし、予算や条例の案を議会に出します。いまの市長は松戸徹さんで、4期目（2025年7月〜2029年7月）です。
              </li>
              <li>
                <strong>市議会</strong>は、予算・条例・契約などを審議して、多数決で決めます。市長の仕事をチェックし、議員自身が条例案や国への意見書を出すこともあります。
              </li>
              <li>
                市議選で選ばれた議員が、4年間この「決める」役割を担います。2025年の市長選の結果は
                <Link href="/archive/mayor-2025" className="link">
                  アーカイブ
                </Link>
                にあります。
              </li>
            </ul>
          </div>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.mayor}>船橋市 市長のプロフィール</Src>
          </p>
        </Section>

        <Section id="year" accent="coral" title="市議会の1年" note="定例会は年4回です。下は2026年の実際の会期です。">
          <div className="max-w-[720px]">
            <div className="relative h-auto">
              <div className="grid grid-cols-12 border-b-2 border-night text-center text-xs text-ink-sub" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="border-l border-line py-1 first:border-l-0">
                    {i + 1}
                    <span className="hidden sm:inline">月</span>
                  </span>
                ))}
              </div>
              <ul className="mt-2 space-y-3">
                {SESSIONS_2026.map((s) => {
                  const a = dayOfYear(s.from[0], s.from[1]);
                  const b = dayOfYear(s.to[0], s.to[1]);
                  return (
                    <li key={s.name}>
                      <span className="relative block h-5" aria-hidden="true">
                        <span
                          className="absolute top-0 h-5 rounded-full border-2 border-night bg-coral"
                          style={{ left: `${(a / 365) * 100}%`, width: `${((b - a + 1) / 365) * 100}%` }}
                        />
                      </span>
                      <span className="mt-1 block text-sm">
                        <strong>{s.name}</strong> {s.from[0]}月{s.from[1]}日〜{s.to[0]}月{s.to[1]}日
                        {'note' in s && <span className="text-ink-sub">（{s.note}）</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <h3 className="mt-8 font-bold">議案が決まるまで</h3>
          <div className="mt-3">
            <BillFlow />
          </div>
          <ul className="mt-6 list-disc space-y-2 pl-5">
            <li>
              委員会は7つあります：{COMMITTEES.join('・')}。予算と決算は、議長を除く全員が入る予算決算委員会で審査します。
            </li>
            <li>
              <strong>一般質問</strong>は、議員が市の仕事について市長たちに質問する場です。時間は会派ごとに「15分×所属人数」の範囲で1人30分まで、無所属は15分まで（答弁の時間は含まない）です。
            </li>
            <li>
              本会議は誰でも傍聴できます（先着順・105席）。本会議と委員会は
              <Src href={SRC.live}>インターネット中継</Src>
              でも見られます。
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.councilOverview}>船橋市議会 議会の概要（令和8年版）</Src>、<Src href={SRC.gallery}>議会の傍聴</Src>
          </p>
        </Section>

        <Section id="kaiha" accent="sun" title="会派とは" note="考えの近い議員が組むグループです。政党と同じとは限らず、政党に入っていない議員どうしで組むこともあります。">
          <ul className="grid max-w-[640px] gap-x-6 gap-y-1 sm:grid-cols-2">
            {councilMeta.kaiha.map((k) => (
              <li key={k.name} className="flex items-center gap-2 border-b border-line py-1.5">
                <KaihaDot kaiha={k.name} />
                <Link href={`/members?kaiha=${encodeURIComponent(k.name)}`} className="link min-w-0 flex-1">
                  {k.name}
                </Link>
                <span className="font-bold tabular-nums">{k.count}人</span>
              </li>
            ))}
          </ul>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>3人以上の会派は、議会の運営を話し合う会派代表者会議に代表を出せます。</li>
            <li>議決では、同じ会派の議員はたいてい同じ側に投票します。会派と違う投票をした例は、各議員のページで見られます。</li>
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            {councilMeta.updatedAt}時点。出典：<Src href={SRC.councilOverview}>船橋市議会 議会の概要</Src>
          </p>
        </Section>

        <Section id="petition" accent="leaf" title="陳情・請願" note="市民が議会に要望を出すしくみです。">
          <dl className="grid max-w-[720px] gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-leaf-tint p-4">
              <dt className="text-lg font-bold">陳情</dt>
              <dd className="mt-1">誰でも出せます。議員の紹介はいりません。</dd>
            </div>
            <div className="rounded-2xl bg-sea-tint p-4">
              <dt className="text-lg font-bold">請願</dt>
              <dd className="mt-1">議員1人以上の紹介（署名か記名押印）が必要です。</dd>
            </div>
          </dl>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>船橋市議会では、どちらも委員会で審査し、本会議で採択するかどうかを決めます。</li>
            <li>書面で、市議会事務局に持っていくか郵送します。定例会の開会日の5日前の午後5時までに受け付けたものが、その定例会で審議されます。</li>
            <li>出した人の住所・氏名は、議会の資料に載ります。</li>
            <li>
              これまでの陳情と、どの会派が賛成・反対したかは
              <Link href="/votes" className="link">
                議案ごとの賛否
              </Link>
              で見られます（「種類」で陳情を選べます）。
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.petition}>船橋市議会 請願・陳情</Src>、<Src href={SRC.petitionDeadline}>受理期限の変更</Src>
          </p>
        </Section>

        <Section id="election" accent="sea" title="市議選のしくみ">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            <Stat label="定数" value={String(councilMeta.seats)} unit="人" note="市全体で1つの選挙区" tint="bg-sea-tint" />
            <Stat label="2023年の立候補" value="73" unit="人" note="50人が当選" tint="bg-sun-tint" />
            <Stat label="2023年の最少当選票" value={n(1854)} unit="票" note="次点は1,839票" tint="bg-coral-tint" />
            <Stat label="2023年の投票率" value="34.73" unit="%" note="有権者約52万人" tint="bg-leaf-tint" />
          </dl>
          <h3 className="mt-6 font-bold">市議選の投票率</h3>
          <dl className="mt-3 max-w-[560px] space-y-2">
            {TURNOUT.map((t) => (
              <div key={t.year} className="grid grid-cols-[4em_1fr_4.5em] items-center gap-3">
                <dt className="tabular-nums">{t.year}年</dt>
                <dd className="h-4 overflow-hidden rounded-full bg-surface" aria-hidden="true">
                  <span className="block h-full rounded-full border-2 border-night bg-sea" style={{ width: `${(t.rate / maxT) * 100}%` }} />
                </dd>
                <dd className="text-right font-bold tabular-nums">{t.rate.toFixed(2)}%</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-ink-sub">棒の右端は50%です。</p>
          <ul className="mt-5 list-disc space-y-2 pl-5">
            <li>投票できるのは、満18歳以上で、引き続き3か月以上船橋市に住んでいる人です。立候補できるのは満25歳以上です。</li>
            <li>投票用紙には候補者1人の名前を書きます。票の多い順に50人が当選します。</li>
            <li>投票時間は午前7時から午後8時までです。告示日の翌日から投票日の前日までは、期日前投票ができます（2023年は市内8か所）。</li>
            <li>
              議案ごとに自分の考えと会派・議員の投票を比べたいときは
              <Link href="/match" className="link">
                議案で比べる
              </Link>
              を使えます。
            </li>
            <li>投票率は2007年の42%から下がり、2023年は有権者のおよそ3人に1人が投票しました。</li>
            <li>
              全候補者の得票や、もっと前の投票率は
              <Link href="/elections" className="link">
                過去の選挙結果
              </Link>
              で見られます。
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.result2023}>2023年 船橋市議会議員一般選挙 開票結果</Src>、<Src href={SRC.turnoutHistory}>議会の概要 Ⅺ 選挙</Src>、
            <Src href={SRC.voters}>選挙権と被選挙権</Src>、<Src href={SRC.early2023}>2023年の期日前投票</Src>、<Src href={SRC.earlyRule}>期日前投票</Src>
          </p>
        </Section>

        <Section id="pay" accent="coral" title="議員の報酬">
          <dl className="grid grid-cols-2 gap-2 sm:max-w-[720px] sm:grid-cols-3 sm:gap-3">
            <Stat label="議員の報酬（月額）" value="61.3" unit="万円" note="議長75.9万円・副議長68.6万円" tint="bg-coral-tint" />
            <Stat label="期末手当（2025年度）" value="4.65" unit="か月分" note="報酬の1.2倍を基礎に計算" tint="bg-surface" />
            <Stat label="政務活動費（月額）" value="8" unit="万円" note="議員1人あたり。調査研究などに使う" tint="bg-sun-tint" />
          </dl>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>報酬の額は2007年4月から変わっていません。</li>
            <li>
              政務活動費の使いみちは収支報告書で公開されています。議員ごとの支出は、
              <Link href="/members" className="link">
                各議員のページ
              </Link>
              で見られます。
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink-sub">
            出典：<Src href={SRC.pay}>議会の概要 Ⅱ 議員</Src>、<Src href={SRC.activity}>船橋市議会政務活動費の交付に関する条例</Src>
          </p>
        </Section>

        <Section id="faq" accent="sun" title="よくある質問">
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-1">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-bold">
                  {f.q}
                  <span className="text-key transition-transform group-open:rotate-180" aria-hidden="true">
                    ▾
                  </span>
                </summary>
                <p className="pb-3">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>
    </CouncilShell>
  );
}
