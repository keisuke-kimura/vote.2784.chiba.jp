import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { councilMembers, councilMeta } from '@/data/council';
import { bills } from '@/data/council/bills';
import { themes } from '@/data/council/themes';
import { areas } from '@/data/council/areas';
import { candidates2027 } from '@/data/council/candidates';

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(councilMeta.updatedAt);
  // 立候補予定者は確認日が議会データより新しいことがあるので、その日付を使う
  const candDates = candidates2027.map((c) => c.checkedAt).filter(Boolean).sort();
  const candUpdated = candDates.length ? new Date(candDates[candDates.length - 1]) : updated;
  const latest = candUpdated > updated ? candUpdated : updated;
  const page = (path: string, priority: number, lastModified: Date = updated) => ({
    // トップは canonical（末尾のスラッシュなし）とそろえる
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    priority,
  });
  return [
    page('/', 1, latest),
    page('/candidates', 0.9, candUpdated),
    page('/members', 0.9),
    page('/votes', 0.8),
    page('/themes', 0.8),
    page('/areas', 0.7),
    page('/guide', 0.8),
    page('/match', 0.7),
    page('/about', 0.5),
    ...councilMembers.map((m) => page(`/members/${m.id}`, 0.8)),
    ...themes.map((t) => page(`/themes/${t.slug}`, 0.6)),
    ...areas.map((a) => page(`/areas/${a.slug}`, 0.6)),
    ...bills.map((b) => page(`/votes/${b.slug}`, 0.5, new Date(b.date))),
    page('/archive/mayor-2025', 0.3, new Date('2025-06-23')),
  ];
}
