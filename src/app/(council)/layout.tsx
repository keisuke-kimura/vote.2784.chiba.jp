import { Noto_Sans_JP } from 'next/font/google';

// デジタル庁デザインシステムの標準書体
const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-noto-sans-jp',
  display: 'swap',
});

export default function CouncilLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${notoSansJP.variable} council min-h-screen`}>{children}</div>;
}
