import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, Users, ArrowRight, FileSearch } from 'lucide-react';
import CouncilShell from '@/components/council/CouncilShell';
import { councilMeta, ELECTION_2027 } from '@/data/council';

export const metadata: Metadata = {
  title: '船橋市議会議員選挙 2027 - 現職議員の活動まとめ',
  description: '2027年春の船橋市議会議員選挙に向けて、現職議員の経歴・一般質問・議決での投票・政務活動費を一次資料から整理しています。',
};

// 会派ごとの帯グラフ色（一覧の会派バッジと同系色）
const BAR_COLORS: Record<string, string> = {
  市民民主連合: 'bg-sky-400',
  公明党: 'bg-violet-400',
  結: 'bg-emerald-400',
  清風会: 'bg-amber-400',
  日本共産党: 'bg-rose-400',
  飛翔: 'bg-teal-400',
  市政会: 'bg-orange-400',
  無所属: 'bg-gray-400',
};

export default function CouncilTopPage() {
  const vacancies = councilMeta.seats - councilMeta.current;
  return (
    <CouncilShell title="船橋市議会議員選挙 2027" subtitle="現職議員の活動まとめ">
      <section className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <p className="text-sm font-semibold text-blue-700">2027年 統一地方選挙</p>
          <h2 className="text-3xl sm:text-5xl font-bold text-gray-900 mt-2 leading-tight">
            船橋市議会議員選挙
          </h2>
          <p className="text-base sm:text-lg text-gray-700 mt-4 max-w-3xl leading-relaxed">
            投票の前に、いまの議員が4年間で何をしてきたかを確認しましょう。
            一般質問、議決での賛否、政務活動費など、議会の公開資料から現職{councilMeta.current}名の活動を整理しました。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/council/members"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
            >
              現職議員の一覧を見る <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/council/votes"
              className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-800 px-6 py-3 rounded-xl font-semibold hover:border-gray-500 transition-colors"
            >
              議案ごとの賛否を見る <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-bold text-gray-900">
              <CalendarDays className="w-5 h-5 text-blue-600" /> 選挙の日程
            </h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-gray-500">投票日</dt>
                <dd className="text-lg font-bold text-gray-900">{ELECTION_2027.votingDay}</dd>
                <dd className="text-xs text-gray-500">{ELECTION_2027.votingDayNote}</dd>
              </div>
              <div>
                <dt className="text-gray-500">告示日</dt>
                <dd className="font-semibold text-gray-900">{ELECTION_2027.noticeDay}</dd>
                <dd className="text-xs text-gray-500">{ELECTION_2027.noticeDayNote}</dd>
              </div>
              <div>
                <dt className="text-gray-500">現議員の任期満了</dt>
                <dd className="font-semibold text-gray-900">{ELECTION_2027.termEnd}</dd>
              </div>
              <div>
                <dt className="text-gray-500">立候補予定者説明会（市選挙管理委員会）</dt>
                <dd className="font-semibold text-gray-900">{ELECTION_2027.briefing}</dd>
              </div>
            </dl>
            <a
              href="https://www.city.funabashi.lg.jp/shisei/senkyo/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline mt-4 inline-block"
            >
              船橋市選挙管理委員会のページ
            </a>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-bold text-gray-900">
              <Users className="w-5 h-5 text-purple-600" /> いまの市議会
            </h3>
            <p className="text-sm text-gray-700 mt-4">
              定数 <span className="font-bold text-gray-900">{councilMeta.seats}</span>・現員{' '}
              <span className="font-bold text-gray-900">{councilMeta.current}</span>
              {vacancies > 0 && <>（欠員{vacancies}）</>}
            </p>
            <div className="flex h-4 rounded-full overflow-hidden mt-3" role="img" aria-label="会派別の議席数">
              {councilMeta.kaiha.map((k) => (
                <div key={k.name} className={BAR_COLORS[k.name] ?? 'bg-gray-300'} style={{ width: `${(k.count / councilMeta.seats) * 100}%` }} />
              ))}
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
              {councilMeta.kaiha.map((k) => (
                <li key={k.name} className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${BAR_COLORS[k.name] ?? 'bg-gray-300'}`} />
                  <span className="text-gray-700">{k.name}</span>
                  <span className="ml-auto font-semibold text-gray-900">{k.count}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-500 mt-3 leading-relaxed">
              会派は議会内のグループで、政党とは一致しない場合があります。欠員1は、2025年の市長選挙に議員が立候補して失職したことによるものです。
            </p>
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
          <h3 className="flex items-center gap-2 font-bold text-gray-900">
            <FileSearch className="w-5 h-5 text-emerald-600" /> このサイトで分かること
          </h3>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[
              ['一般質問', '今任期12回の定例会で、いつ・どんなテーマを質問したか'],
              ['議決での投票', '全会一致にならなかった議案・陳情で、どちらに投票したか。会派と異なる投票も'],
              ['政務活動費', '交付された活動費をいくら使い、いくら返したか'],
              ['経歴・主張', '本人の経歴と掲げる政策（本人の主張として区別して掲載）'],
            ].map(([t, d]) => (
              <li key={t} className="bg-gray-50 rounded-xl p-4">
                <p className="font-semibold text-gray-900">{t}</p>
                <p className="text-gray-600 mt-1">{d}</p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-500 mt-4 leading-relaxed">
            点数付けやランキングは行っていません。数字は議会の公開資料にもとづく記録で、多い・少ないだけで議員の良し悪しを判断できるものではありません。
            立候補者の一覧は告示後に掲載する予定です。
          </p>
        </section>
      </div>
    </CouncilShell>
  );
}
