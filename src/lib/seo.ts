import type { Metadata } from 'next';

export const SITE_URL = 'https://vote.2784.chiba.jp';
export const SITE_NAME = '船橋市議会議員選挙 2027';

export type ShareImage = { url: string; alt: string };

const DEFAULT_IMAGE: ShareImage = {
  url: '/og-council.png',
  alt: '船橋市議会議員選挙 2027：議員・議案の賛否・立候補予定者を出典つきでまとめたサイト',
};

/** ページごとの title / description を、検索・SNS・AI向けのメタデータにそろえて展開する */
export function seo(title: string, description: string, image: ShareImage = DEFAULT_IMAGE): Metadata {
  return {
    title,
    description,
    alternates: { canonical: './' },
    openGraph: { title, description, url: './', siteName: SITE_NAME, locale: 'ja_JP', type: 'website', images: [{ ...image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
