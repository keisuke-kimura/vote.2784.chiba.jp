import Link from 'next/link';
import { mayorMetadata } from './metadata';

export const metadata = mayorMetadata;

// 選挙期間中に公開していたページ。内容は当時のまま残し、上に記録である旨を出す
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="border-b border-gray-300 bg-gray-100">
        <p className="mx-auto max-w-7xl px-4 py-3 text-sm leading-relaxed text-gray-800 sm:px-6 lg:px-8">
          このページは2025年6月22日の船橋市長選挙の期間中に公開していたものです。内容は当時のまま残しています。
          <Link href="/archive/mayor-2025" className="ml-1 font-bold text-blue-800 underline underline-offset-4">
            選挙結果を見る
          </Link>
          <span className="mx-2 text-gray-400">|</span>
          <Link href="/" className="font-bold text-blue-800 underline underline-offset-4">
            2027年 市議会議員選挙のページへ
          </Link>
        </p>
      </div>
      {children}
    </>
  );
}
