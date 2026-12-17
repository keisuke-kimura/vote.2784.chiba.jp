// 2025年船橋市長選挙のページ共通のメタデータ（市長選のページは選挙後もアーカイブとして残す）
import type { Metadata } from 'next';

export const mayorMetadata: Metadata = {
  title: "船橋市長選挙 2025（選挙期間中のページ） - アーカイブ",
  description: "2025年船橋市長選挙の候補者政策をAIで簡単に比較・検索できるサイトです",
  openGraph: {
    title: '船橋市長選挙 2025 - 候補者政策比較プラットフォーム',
    description: '候補者の政策をAIチャットで簡単に比較。投開票日6月22日。',
    url: 'https://vote.2784.chiba.jp/archive/mayor-2025/campaign',
    siteName: '船橋市長選挙 2025',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: '船橋市長選挙 2025 候補者政策比較プラットフォーム',
      },
    ],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '船橋市長選挙 2025 - 候補者政策比較プラットフォーム',
    description: '候補者の政策をAIチャットで簡単に比較。投開票日6月22日。',
    images: ['/og-image.png'],
  },
};

