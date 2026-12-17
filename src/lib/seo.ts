import type { Metadata } from 'next';

export const SITE_URL = 'https://vote.2784.chiba.jp';
export const SITE_NAME = '船橋市議会議員選挙 2027';

/** ページごとの title / description を、検索・SNS・AI向けのメタデータにそろえて展開する */
export function seo(title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: './' },
    openGraph: { title, description, url: './', siteName: SITE_NAME, locale: 'ja_JP', type: 'website', images: ['/og-image.png'] },
    twitter: { card: 'summary', title, description },
  };
}
