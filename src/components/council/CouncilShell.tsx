import Link from 'next/link';
import { ArrowLeft, Vote } from 'lucide-react';
import { councilMeta } from '@/data/council';

type Props = {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
};

export default function CouncilShell({ title, subtitle, backHref, backLabel = '戻る', children }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {backHref && (
              <>
                <Link
                  href={backHref}
                  className="flex items-center gap-1.5 text-gray-600 hover:text-gray-900 transition-colors shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-medium text-sm sm:text-base">{backLabel}</span>
                </Link>
                <div className="w-px h-6 bg-gray-300 shrink-0" />
              </>
            )}
            <Link href="/council" className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shrink-0">
                <Vote className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-semibold text-gray-900 truncate">{title}</h1>
                {subtitle && <p className="text-xs text-gray-600 font-medium truncate">{subtitle}</p>}
              </div>
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-amber-50 border-b border-amber-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
            掲載情報は船橋市議会・船橋市選挙管理委員会の公開資料、議員本人・政党の発信などをもとに、AIを活用して整理したものです（{councilMeta.updatedAt}時点）。
            各項目の出典リンクから原典をご確認ください。誤りのご指摘を歓迎します。
          </p>
        </div>
      </section>

      <main>{children}</main>

      <footer className="bg-gray-900 py-10 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-300 font-medium">船橋市議会議員選挙 2027</p>
          <p className="text-gray-400 text-sm mt-2">
            このサイトは有権者が現職議員の活動を確認するための情報をまとめたものです。
          </p>
          <p className="text-gray-500 text-xs mt-2">特定の候補者・政党・会派を支持するものではありません。</p>
          <p className="mt-4">
            <Link href="/mayor-2025" className="text-gray-400 hover:text-gray-200 text-xs underline">
              2025年 船橋市長選挙のページ
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
