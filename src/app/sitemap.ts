import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { councilMembers, councilMeta } from '@/data/council';
import { bills } from '@/data/council/bills';
import { themes } from '@/data/council/themes';
import { areas } from '@/data/council/areas';
import { siteUpdates } from '@/data/council/updates';
import { generalElections } from '@/data/council/elections';
import { candidateForMember, candidates2027, candidatesWithPage } from '@/data/council/candidates';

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
    page('/elections', 0.7, new Date('2026-12-28')),
    ...generalElections.map((e) => page(`/elections/${e.year}`, 0.6, new Date('2026-12-28'))),
    page('/elections/by-elections', 0.5, new Date('2026-12-28')),
    page('/about', 0.5),
    page('/updates', 0.4, new Date(siteUpdates[0].date)),
    ...candidatesWithPage.map((c) => page(`/candidates/${c.id}`, 0.8, new Date(c.checkedAt))),
    ...councilMembers.map((m) => {
      // 立候補予定者の欄がある議員ページは、その確認日のほうが新しければそちらを使う
      const c = candidateForMember(m.id);
      const d = c ? new Date(c.checkedAt) : updated;
      return page(`/members/${m.id}`, 0.8, d > updated ? d : updated);
    }),
    ...themes.map((t) => page(`/themes/${t.slug}`, 0.6)),
    ...areas.map((a) => page(`/areas/${a.slug}`, 0.6)),
    ...bills.map((b) => page(`/votes/${b.slug}`, 0.5, new Date(b.date))),
    page('/archive/mayor-2025', 0.3, new Date('2025-06-23')),
  ];
}
