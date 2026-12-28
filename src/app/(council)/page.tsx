import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, seo } from '@/lib/seo';
import UpdateList from '@/components/council/UpdateList';
import { formatDate, updatesByDate } from '@/data/council/updates';
import JsonLd from '@/components/JsonLd';
import Link from 'next/link';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { ButtonLink, Section, ext } from '@/components/council/ui';
import Countdown from '@/components/council/Countdown';
import { CandidatesArt, HeroCrowd, HeroTown, MembersArt, StepArt, ThemeIcon, VotesArt } from '@/components/council/Illustrations';
import { themes } from '@/data/council/themes';
import { border, generalElections } from '@/data/council/elections';
import { AREA_TINT, areas } from '@/data/council/areas';
import AreaMap from '@/components/council/AreaMap';
import { councilMeta, ELECTION_2027, KAIHA_SEAT_COLORS } from '@/data/council';
import { bills } from '@/data/council/bills';
import { candidates2027 } from '@/data/council/candidates';

export const metadata: Metadata = seo(
  '船橋市議選2027 候補者・議員の情報まとめ - 船橋市議会議員選挙 2027',
  '2027年4月の船橋市議会議員選挙（船橋市議選）の立候補予定者と現職議員の情報を、公開資料から出典つきでまとめた中立の情報サイトです。議案ごとの賛否、選挙と市議会のしくみも分かります。',
);

function SeatChart() {
  const seats: (string | null)[] = councilMeta.kaiha.flatMap((k) => Array<string>(k.count).fill(k.name));
  while (seats.length < councilMeta.seats) seats.push(null);
  const vacancies = councilMeta.seats - councilMeta.current;
  const summary = councilMeta.kaiha.map((k) => `${k.name}${k.count}`).join('、');
  return (
    <figure>
      <div
        role="img"
        aria-label={`定数${councilMeta.seats}のうち、${summary}${vacancies ? `、欠員${vacancies}` : ''}`}
        className="grid grid-cols-10 gap-1 sm:gap-1.5 max-w-[560px] md:max-w-none md:grid-cols-25 lg:gap-2"
      >
        {seats.map((k, i) => (
          <span
            key={i}
            className={`aspect-square rounded-full ${k ? '' : 'border-2 border-dashed border-ink-muted bg-white'}`}
            style={k ? { backgroundColor: KAIHA_SEAT_COLORS[k] ?? '#7f7f7f' } : undefined}
          />
        ))}
      </div>
      <figcaption className="mt-5">
        <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2 max-w-[640px] md:max-w-none lg:gap-x-12 text-[15px]">
          {councilMeta.kaiha.map((k) => (
            <li key={k.name} className="flex items-center gap-2.5 border-b border-line-weak pb-1.5">
              <span className="size-3.5 shrink-0 rounded-full" style={{ backgroundColor: KAIHA_SEAT_COLORS[k.name] }} aria-hidden="true" />
              <Link href={`/members?kaiha=${encodeURIComponent(k.name)}`} className="link">
                {k.name}
              </Link>
              <span className="ml-auto tabular-nums font-bold">{k.count}人</span>
            </li>
          ))}
          {vacancies > 0 && (
            <li className="flex items-center gap-2.5 border-b border-line-weak pb-1.5">
              <span className="size-3.5 shrink-0 rounded-full border-2 border-dashed border-ink-muted" aria-hidden="true" />
              欠員
              <span className="ml-auto tabular-nums font-bold">{vacancies}</span>
            </li>
          )}
        </ul>
        <p className="mt-4 text-sm text-ink-sub">
          会派は議会の中のグループで、政党と一致しないことがあります。欠員1は、2025年の市長選挙に議員が立候補して失職したことによるものです。
        </p>
      </figcaption>
    </figure>
  );
}

// 最後に更新した日の分だけをトップに出す
const [latestDate, latestUpdates] = updatesByDate()[0];

export default function CouncilTopPage() {
  return (
    <CouncilShell current="top">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: SITE_NAME,
              url: SITE_URL,
              inLanguage: 'ja',
              description: '2027年の船橋市議会議員選挙（船橋市議選）に向けて、立候補予定者と現職議員の情報、議案ごとの賛否、選挙と市議会のしくみを、公開資料から出典つきで整理した中立の有権者向け情報サイト。',
            },
            {
              '@type': 'Event',
              name: '船橋市議会議員一般選挙（2027年）',
              description: `投票日は${ELECTION_2027.votingDay}の見込み（統一地方選挙の特例法による。市選挙管理委員会の正式な告示前）。定数${councilMeta.seats}、市全体で1つの選挙区。`,
              startDate: '2027-04-25',
              eventStatus: 'https://schema.org/EventScheduled',
              eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
              location: { '@type': 'Place', name: '千葉県船橋市', address: { '@type': 'PostalAddress', addressRegion: '千葉県', addressLocality: '船橋市', addressCountry: 'JP' } },
              organizer: { '@type': 'GovernmentOrganization', name: '船橋市選挙管理委員会', url: 'https://www.city.funabashi.lg.jp/shisei/senkyo/' },
            },
          ],
        }}
      />
      <div className="bg-sun">
        <div className={`${CONTAINER} pt-10 sm:pt-14`}>
          <div className="grid items-center gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] xl:grid-cols-[minmax(0,1fr)_520px]">
            <div>
              {/* Safari は文節での改行に対応していないため、改行してよい位置を明示する */}
              <h1 className="text-[34px] min-[380px]:text-[38px] sm:text-[60px] font-bold leading-[1.15] tracking-[-0.01em] text-ink">
                <span className="inline-block whitespace-nowrap">船橋市議会</span>
                <span className="inline-block whitespace-nowrap">議員選挙</span>
                <span className="mt-1 block text-[64px] min-[380px]:text-[72px] sm:text-[112px] leading-none tracking-[-0.03em] [-webkit-text-stroke:3px_#10265c] text-white [paint-order:stroke_fill] [text-shadow:5px_5px_0_#10265c]">
                  2027
                </span>
              </h1>
              <p className="mt-6 max-w-[34em] text-lg leading-[1.8] text-ink">
                船橋市議選では、60〜70人台の立候補者の中から1人を選んで投票します（前回2023年は73人）。だれに入れるかを考える材料を、公開資料から出典つきで集めました。
              </p>
              <div className="mt-6 inline-block rotate-[-3deg]">
                <Countdown />
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[560px]">
              <HeroCrowd className="w-full" />
            </div>
          </div>
          <ul className="relative z-10 mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { href: '/guide', title: 'はじめての人へ', body: '市議会は何をしているの？選挙のしくみは？', tint: 'bg-sea-tint' },
              { href: '/match', title: '議案で比べる', body: '実際の議案に答えて、考えの近い会派・議員を見る', tint: 'bg-coral-tint' },
              { href: '/candidates', title: '立候補予定者', body: '表明している人と、本人が掲げる政策', tint: 'bg-leaf-tint' },
            ].map((x) => (
              <li key={x.href}>
                <Link href={x.href} className={`group flex h-full flex-col rounded-2xl border-[3px] border-night ${x.tint} px-5 py-4 shadow-[0_4px_0_#10265c] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_1px_0_#10265c]`}>
                  <span className="text-xl font-bold text-key underline underline-offset-4">{x.title}</span>
                  <span className="mt-1 text-sm text-ink-sub">{x.body}</span>
                </Link>
              </li>
            ))}
          </ul>
          <dl className="mt-8 grid max-w-[720px] border-[3px] border-night grid-cols-1 rounded-2xl bg-white px-5 py-2 sm:grid-cols-[10em_1fr] sm:px-6">
            <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line-weak sm:py-3">投票日</dt>
            <dd className="pb-3 border-b border-line-weak sm:py-3">
              <span className="text-2xl font-bold">{ELECTION_2027.votingDay}</span>
              <span className="block text-sm text-ink-sub">{ELECTION_2027.votingDayNote}</span>
            </dd>
            <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line-weak sm:py-3">告示日</dt>
            <dd className="pb-3 border-b border-line-weak sm:py-3">
              {ELECTION_2027.noticeDay}
              <span className="block text-sm text-ink-sub">{ELECTION_2027.noticeDayNote}</span>
            </dd>
            <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line-weak sm:py-3">いまの議員の任期</dt>
            <dd className="pb-3 border-b border-line-weak sm:py-3">{ELECTION_2027.termEnd}まで</dd>
            <dt className="pt-3 text-sm text-ink-sub sm:py-3">立候補予定者説明会</dt>
            <dd className="pb-3 sm:py-3">
              {ELECTION_2027.briefing}
              <span className="block text-sm text-ink-sub">船橋市選挙管理委員会が開く</span>
              <a href="https://www.city.funabashi.lg.jp/shisei/senkyo/index.html" {...ext} className="link block text-sm">
                船橋市選挙管理委員会のページ（外部サイト）
              </a>
            </dd>
          </dl>
        </div>
        <HeroTown className="mt-10 block h-[96px] w-full sm:h-[150px]" />
      </div>

      <div className={CONTAINER}>
        <Section title="投票日までの流れ" accent="sun" className="pt-12">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { art: 'briefing' as const, when: ELECTION_2027.briefing, what: '立候補予定者説明会', note: '選挙管理委員会が開く、立候補の手続きの説明会' },
              { art: 'notice' as const, when: ELECTION_2027.noticeDay, what: '告示（選挙運動のスタート）', note: '立候補の届け出が受け付けられ、ポスターの掲示などが始まる（推定）' },
              { art: 'early' as const, when: '告示の翌日〜投票日の前日', what: '期日前投票', note: '投票日に行けない人は、この期間に投票できる' },
              { art: 'day' as const, when: ELECTION_2027.votingDay, what: '投票日', note: '同じ日の夜に開票（見込み）' },
            ].map((s, i) => (
              <li key={s.what} className="relative rounded-2xl bg-surface p-5">
                <span className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full bg-night text-sm font-bold text-white">
                  {i + 1}
                </span>
                <StepArt kind={s.art} className="size-14" />
                <p className="mt-3 text-sm font-bold text-ink-sub">{s.when}</p>
                <p className="text-lg font-bold">{s.what}</p>
                <p className="mt-1 text-sm text-ink-sub">{s.note}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-ink-sub">日程は見込みを含みます。正式な日程は船橋市選挙管理委員会の発表で確認してください。</p>
        </Section>

        <Section title={`いまの市議会（定数${councilMeta.seats}）`} accent="sea">
          <SeatChart />
        </Section>

        <Section title="候補者・議員・議案を調べる" accent="coral">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col rounded-2xl bg-sun-tint p-6 sm:p-7">
              <CandidatesArt className="mb-3 h-20 w-auto" />
              <h3 className="text-xl font-bold">立候補予定者</h3>
              <p className="mt-2 text-ink">
                新人を含め、立候補を表明している{candidates2027.length > 0 ? `${candidates2027.length}人` : '人'}を、政党の発表や本人の発信、報道をもとにまとめています。発表の時期は政党によって違うため、今載っているのは一部で、政党にも偏りがあります。
              </p>
              <div className="mt-auto pt-5">
                <ButtonLink href="/candidates">立候補予定者を見る</ButtonLink>
              </div>
            </div>
            <div className="flex flex-col rounded-2xl bg-leaf-tint p-6 sm:p-7">
              <MembersArt className="mb-3 h-20 w-auto" />
              <h3 className="text-xl font-bold">議員一覧</h3>
              <p className="mt-2 text-ink">
                {councilMeta.current}人の会派・期数・一般質問の回数を一覧にしています。議員ごとのページでは、経歴、本人が掲げる政策、一般質問のテーマ、議決での賛否、政務活動費をまとめています。
              </p>
              <div className="mt-auto pt-5">
                <ButtonLink href="/members">議員一覧を見る</ButtonLink>
              </div>
            </div>
            <div className="flex flex-col rounded-2xl bg-coral-tint p-6 sm:p-7">
              <VotesArt className="mb-3 h-20 w-auto" />
              <h3 className="text-xl font-bold">議案ごとの賛否</h3>
              <p className="mt-2 text-ink">
                全会一致で可決・採択されなかった{bills.length}件の議案・陳情・意見書について、どの会派・議員が賛成し、反対したかを確認できます。
              </p>
              <div className="mt-auto pt-5">
                <ButtonLink href="/votes">議案ごとの賛否を見る</ButtonLink>
              </div>
            </div>
          </div>
        </Section>

        <Section title="テーマから探す" accent="leaf" note="子育て、防災、まちづくりなど、気になるテーマから議員の質問や議案を探せます。">
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {themes.map((th) => (
              <li key={th.slug}>
                <Link
                  href={`/themes/${th.slug}`}
                  className="flex h-full flex-col items-center gap-1.5 rounded-2xl border border-line bg-white px-2 py-3 text-center hover:bg-sun-tint"
                >
                  <ThemeIcon slug={th.slug} className="size-10" />
                  <span className="text-sm font-bold leading-snug text-ink">{th.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="地域から探す" accent="sea" note="南部・西部・中部・東部・北部の5つの地域ごとに、地名が出てくる一般質問と前回の投票率を見られます。">
          <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,260px)_1fr]">
            <AreaMap className="mx-auto w-full max-w-[260px]" />
            <ul className="flex flex-wrap gap-2">
              {areas.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/areas/${a.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-night bg-white px-4 font-bold hover:bg-sun-tint"
                  >
                    <span className="size-3.5 rounded-full border-2 border-night" style={{ background: AREA_TINT[a.slug].fill }} aria-hidden="true" />
                    {a.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section title="過去の選挙結果" accent="sun" note="2007年からの5回分を載せています。どの回も50人が当選しました。">
          <ul className="grid gap-2 sm:grid-cols-5 sm:gap-3">
            {generalElections.map((e) => (
              <li key={e.year}>
                <Link
                  href={`/elections/${e.year}`}
                  className="flex h-full items-baseline justify-between gap-2 rounded-2xl border border-line bg-white px-4 py-3 hover:bg-sun-tint sm:block"
                >
                  <span className="font-bold text-key underline underline-offset-4">{e.year}年</span>
                  <span className="text-sm text-ink-sub sm:mt-1 sm:block">
                    {e.candidates}人が立候補<span className="sm:hidden">、</span>
                    <span className="sm:block">最少{Math.round(border(e).last.votes).toLocaleString('ja-JP')}票で当選</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5">
            <Link href="/elections" className="link font-bold">
              5回分の比較と投票率の移り変わりを見る
            </Link>
          </p>
        </Section>

        <Section title="最近の更新" accent="coral">
          <p className="mb-3 font-bold">
            <time dateTime={latestDate}>{formatDate(latestDate)}</time>
          </p>
          <UpdateList items={latestUpdates} />
          <p className="mt-5">
            <Link href="/updates" className="link font-bold">
              これまでの更新履歴を見る
            </Link>
          </p>
        </Section>

        <Section title="このサイトの考え方" accent="sun">
          <ul className="list-disc space-y-2 pl-5">
            <li>総合点やおすすめ順は出していません。並べ替えは、見る人が自分で選んだときだけです。回数の多い・少ないだけで、議員の良し悪しは判断できません。</li>
            <li>本人の主張と、議会の記録を分けて載せています。主張の内容は検証していません。</li>
            <li>すべての項目に出典を付けています。立候補者の一覧は、告示のあとに載せる予定です。</li>
          </ul>
          <p className="mt-4">
            <Link href="/about" className="link">
              データの集め方と注意点
            </Link>
          </p>
        </Section>
      </div>
    </CouncilShell>
  );
}
