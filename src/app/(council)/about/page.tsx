import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section, ext } from '@/components/council/ui';
import { councilMeta } from '@/data/council';
import { bills } from '@/data/council/bills';

export const metadata: Metadata = seo(
  'このサイトについて - 船橋市議会議員選挙 2027',
  'データの集め方、AIの使い方、注意点をまとめています。',
);

const SOURCES: { title: string; body: React.ReactNode; href: string; hrefLabel: string }[] = [
  {
    title: '議員の名簿・会派・委員会',
    body: '船橋市議会の会派別名簿をもとにしています。',
    href: 'https://www.city.funabashi.lg.jp/assembly/004/001/p138768.html',
    hrefLabel: '船橋市議会 会派別名簿',
  },
  {
    title: '一般質問',
    body: `今任期の定例会${councilMeta.sessionsInTerm}会期の「一般質問主意通告書」から、質問日と大項目を整理しています。「質問と市の答え」は、市議会の広報紙「ふなばし市議会だより」の記事をもとに、AIを使って短くまとめ、紙面と照合したものです。質問の一部だけで、発言そのものではありません。実際のやりとりは会議録で確認してください。`,
    href: 'https://www.city.funabashi.lg.jp/assembly/012/p013787.html',
    hrefLabel: '船橋市議会 定例会及び臨時会',
  },
  {
    title: '議決での賛否',
    body: `各会期の「議決結果」ページと「各議員の賛否」PDFから、全会一致で可決・採択されなかった${bills.length}件の賛否を整理しています。PDF はプログラムで読み取り、議決結果ページの会派ごとの記載とすべて照らし合わせました。`,
    href: 'https://www.city.funabashi.lg.jp/assembly/012/p013787.html',
    hrefLabel: '船橋市議会 定例会及び臨時会',
  },
  {
    title: '政務活動費',
    body: '令和5〜7年度の収支報告書（手書きのスキャン画像）を読み取っています。読み違いがあるかもしれないので、正確な金額は原本で確認してください。',
    href: 'https://www.city.funabashi.lg.jp/assembly/',
    hrefLabel: '船橋市議会',
  },
  {
    title: '経歴・本人が掲げる政策・報道',
    body: '議員本人のサイトやSNS、選挙公報、政党の発表、報道をもとにしています。本人の主張は主張として載せ、このサイトでは内容を検証していません。病歴など、議員としての活動に関わらない個人の情報は載せていません。',
    href: 'https://www.city.funabashi.lg.jp/shisei/senkyo/index.html',
    hrefLabel: '船橋市選挙管理委員会',
  },
];

export default function AboutPage() {
  return (
    <CouncilShell current="about" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: 'このサイトについて' }]}>
      <PageHeader
        title="このサイトについて"
        lead={
          <p>
            2027年春の船橋市議会議員選挙で投票先を考えるときに、いまの議員が議会で何をしてきたかを確かめられるように、公開されている資料を整理したサイトです。特定の候補者・政党・会派を支持するものではありません。
          </p>
        }
      />
      <div className={CONTAINER}>
        <Section accent="sea" title="データの出どころ" note={`議員名簿などは${councilMeta.updatedAt}時点、議決での賛否は${councilMeta.votesThrough}の議決分までです。立候補予定者の確認日は各人の欄にあります。`}>
          <dl className="border-t border-line">
            {SOURCES.map((s) => (
              <div key={s.title} className="grid gap-1 border-b border-line py-4 md:grid-cols-[14em_1fr] md:gap-6">
                <dt className="font-bold">{s.title}</dt>
                <dd>
                  <p>{s.body}</p>
                  <p className="mt-1 text-sm">
                    <a href={s.href} {...ext} className="link">
                      {s.hrefLabel}（外部サイト）
                    </a>
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section accent="sun" title="AIの使い方">
          <ul className="list-disc space-y-2 pl-5">
            <li>資料の収集、表への書き起こし、プロフィールの文章の整理にAIを使っています。</li>
            <li>文章の一行ごとに出典を付け、元の調査メモにない数字が混ざっていないかをプログラムで確かめています。</li>
            <li>それでも誤りが残っている可能性があります。判断に使うときは、出典の原典を確認してください。</li>
          </ul>
        </Section>

        <Section accent="coral" title="載せていないもの・注意点">
          <ul className="list-disc space-y-2 pl-5">
            <li>総合点やおすすめ順は出していません。並べ替えは、見る人が自分で選んだときだけです。回数の多い・少ないだけでは、議員の良し悪しは判断できません。</li>
            <li>議長・副議長は在任中に一般質問をしないため、一般質問の回数が少なくなります。</li>
            <li>議決のデータは、令和8年第4回定例会の2026年12月18日の議決分までです。12月18日の分は、議員ごとの賛否の PDF がまだ公開されていないため、議決結果ページの会派ごとの態度・注記・退席・欠席の記載から割り出しています。PDF が公開されたら照らし合わせます。</li>
            <li>議員の顔写真は、利用の許可を得るまで載せていません。</li>
            <li>立候補者の一覧は、告示のあとに載せる予定です。</li>
          </ul>
        </Section>

        <Section accent="sea" title="アクセス解析">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              どのページがどれくらい見られているかを知るために、Google が提供する「Google アナリティクス」を使っています。
              Cookie を使って閲覧の情報を集めますが、名前やメールアドレスなど個人を特定する情報は集めていません。
            </li>
            <li>
              集めた情報は Google のプライバシーポリシーに沿って扱われます。くわしくは
              <a href="https://policies.google.com/technologies/partner-sites?hl=ja" {...ext} className="link">
                Google のサービスを使うサイトやアプリから収集した情報の Google による使用
              </a>
              をご覧ください。
            </li>
            <li>
              計測されたくない場合は、
              <a href="https://tools.google.com/dlpage/gaoptout?hl=ja" {...ext} className="link">
                Google アナリティクス オプトアウト アドオン
              </a>
              を使うか、ブラウザで Cookie を無効にしてください。
            </li>
            <li>「議案で比べる」の答えは、お使いの端末の中だけで計算しています。答えの内容をこのサイトに送ったり、保存したりはしていません。</li>
          </ul>
        </Section>
      </div>
    </CouncilShell>
  );
}
