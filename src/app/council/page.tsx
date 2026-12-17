import type { Metadata } from 'next';
import Link from 'next/link';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { ButtonLink, Section, ext } from '@/components/council/ui';
import { councilMeta, ELECTION_2027, KAIHA_SEAT_COLORS } from '@/data/council';
import { bills } from '@/data/council/bills';

export const metadata: Metadata = {
  title: '船橋市議会議員選挙 2027 - 現職議員の活動まとめ',
  description: '2027年春の船橋市議会議員選挙に向けて、現職議員の経歴・一般質問・議決での投票・政務活動費を一次資料から整理しています。',
};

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
        className="grid grid-cols-10 gap-1 sm:gap-1.5 max-w-[560px]"
      >
        {seats.map((k, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[3px] ${k ? '' : 'border-2 border-dashed border-ink-muted bg-white'}`}
            style={k ? { backgroundColor: KAIHA_SEAT_COLORS[k] ?? '#7f7f7f' } : undefined}
          />
        ))}
      </div>
      <figcaption className="mt-5">
        <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2 max-w-[640px] text-[15px]">
          {councilMeta.kaiha.map((k) => (
            <li key={k.name} className="flex items-center gap-2.5 border-b border-line-weak pb-1.5">
              <span className="size-3.5 shrink-0 rounded-[2px]" style={{ backgroundColor: KAIHA_SEAT_COLORS[k.name] }} aria-hidden="true" />
              <Link href={`/council/members?kaiha=${encodeURIComponent(k.name)}`} className="link">
                {k.name}
              </Link>
              <span className="ml-auto tabular-nums font-bold">{k.count}人</span>
            </li>
          ))}
          {vacancies > 0 && (
            <li className="flex items-center gap-2.5 border-b border-line-weak pb-1.5">
              <span className="size-3.5 shrink-0 rounded-[2px] border-2 border-dashed border-ink-muted" aria-hidden="true" />
              欠員
              <span className="ml-auto tabular-nums font-bold">{vacancies}</span>
            </li>
          )}
        </ul>
        <p className="mt-4 max-w-[42em] text-sm text-ink-sub">
          会派は議会の中のグループで、政党と一致しないことがあります。欠員1は、2025年の市長選挙に議員が立候補して失職したことによるものです。
        </p>
      </figcaption>
    </figure>
  );
}

export default function CouncilTopPage() {
  return (
    <CouncilShell current="top">
      <div className={`${CONTAINER} pt-10 pb-12 sm:pt-14`}>
        <h1 className="text-[32px] sm:text-[45px] font-bold leading-[1.3] text-ink">
          船橋市議会議員選挙 2027
        </h1>
        <p className="mt-5 max-w-[36em] text-lg leading-[1.8] text-ink-sub">
          いまの議員{councilMeta.current}人が、この4年間の議会で何をしてきたか。一般質問、議決での賛否、政務活動費を、議会の公開資料から整理しました。
        </p>
        <dl className="mt-8 grid max-w-[720px] grid-cols-1 border-t border-line sm:grid-cols-[10em_1fr]">
          <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line sm:py-3">投票日</dt>
          <dd className="pb-3 border-b border-line sm:py-3">
            <span className="text-2xl font-bold">{ELECTION_2027.votingDay}</span>
            <span className="block text-sm text-ink-sub">{ELECTION_2027.votingDayNote}</span>
          </dd>
          <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line sm:py-3">告示日</dt>
          <dd className="pb-3 border-b border-line sm:py-3">
            {ELECTION_2027.noticeDay}
            <span className="block text-sm text-ink-sub">{ELECTION_2027.noticeDayNote}</span>
          </dd>
          <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line sm:py-3">いまの議員の任期</dt>
          <dd className="pb-3 border-b border-line sm:py-3">{ELECTION_2027.termEnd}まで</dd>
          <dt className="pt-3 text-sm text-ink-sub sm:border-b sm:border-line sm:py-3">立候補予定者説明会</dt>
          <dd className="pb-3 border-b border-line sm:py-3">
            {ELECTION_2027.briefing}（船橋市選挙管理委員会）
          </dd>
        </dl>
        <p className="mt-3 text-sm">
          <a href="https://www.city.funabashi.lg.jp/shisei/senkyo/index.html" {...ext} className="link">
            船橋市選挙管理委員会のページ（外部サイト）
          </a>
        </p>
      </div>

      <div className={CONTAINER}>
        <Section title={`いまの市議会（定数${councilMeta.seats}）`}>
          <SeatChart />
        </Section>

        <Section title="議員と議案を調べる">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-xl font-bold">議員一覧</h3>
              <p className="mt-2 text-ink-sub">
                {councilMeta.current}人の会派・期数・一般質問の回数を一覧にしています。議員ごとのページでは、経歴、本人が掲げる政策、一般質問のテーマ、議決での賛否、政務活動費をまとめています。
              </p>
              <div className="mt-4">
                <ButtonLink href="/council/members">議員一覧を見る</ButtonLink>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold">議案ごとの賛否</h3>
              <p className="mt-2 text-ink-sub">
                全会一致にならなかった{bills.length}件の議案・陳情・意見書について、どの会派・議員が賛成し、反対したかを確認できます。
              </p>
              <div className="mt-4">
                <ButtonLink href="/council/votes" variant="secondary">
                  議案ごとの賛否を見る
                </ButtonLink>
              </div>
            </div>
          </div>
        </Section>

        <Section title="このサイトの考え方">
          <ul className="max-w-[44em] list-disc space-y-2 pl-5">
            <li>点数付けやランキングはしていません。回数の多い・少ないだけで、議員の良し悪しは判断できません。</li>
            <li>本人の主張と、議会の記録を分けて載せています。主張の内容は検証していません。</li>
            <li>すべての項目に出典を付けています。立候補者の一覧は、告示のあとに載せる予定です。</li>
          </ul>
          <p className="mt-4">
            <Link href="/council/about" className="link">
              データの集め方と注意点
            </Link>
          </p>
        </Section>
      </div>
    </CouncilShell>
  );
}
