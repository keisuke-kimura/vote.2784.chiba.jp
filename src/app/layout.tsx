import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://vote.2784.chiba.jp'),
  title: '船橋市議選2027 候補者・議員の情報まとめ - 船橋市議会議員選挙 2027',
  description: '2027年4月の船橋市議会議員選挙（船橋市議選）の立候補予定者と現職議員の情報を、公開資料から出典つきでまとめた中立の情報サイトです。',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: '船橋市議選2027 候補者・議員の情報まとめ',
    description: '2027年の船橋市議会議員選挙の立候補予定者と現職議員の情報を、公開資料から出典つきでまとめた中立の情報サイトです。',
    url: './',
    siteName: '船橋市議会議員選挙 2027',
    locale: 'ja_JP',
    type: 'website',
    images: [{ url: '/og-council.png', width: 1200, height: 630, alt: '船橋市議会議員選挙 2027：議員・議案の賛否・立候補予定者を出典つきでまとめたサイト' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-council.png'],
    title: '船橋市議選2027 候補者・議員の情報まとめ',
    description: '2027年の船橋市議会議員選挙の立候補予定者と現職議員の情報を、公開資料から出典つきでまとめた中立の情報サイトです。',
  },
};

export const viewport = {
  themeColor: '#10265c',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-KL9R6CSHDJ"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-KL9R6CSHDJ');
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
