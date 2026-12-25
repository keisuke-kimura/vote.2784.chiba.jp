import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader } from '@/components/council/ui';
import UpdateList from '@/components/council/UpdateList';
import { formatDate, updatesByDate } from '@/data/council/updates';

export const metadata: Metadata = seo(
  '更新履歴 - 船橋市議会議員選挙 2027',
  '立候補予定者の追加、議決結果の追加、内容の訂正など、このサイトの更新の記録です。',
);

export default function UpdatesPage() {
  return (
    <CouncilShell breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '更新履歴' }]}>
      <PageHeader
        title="更新履歴"
        lead={
          <p>
            情報が集まり次第、更新しています。載せていた内容に誤りがあって直したときは「訂正」として残します。文字の大きさや配置など、内容に関わらない変更は載せていません。
          </p>
        }
      />
      <div className={CONTAINER}>
        <div className="mt-8 border-t border-line">
          {updatesByDate().map(([date, items]) => (
            <section key={date} className="grid gap-3 border-b border-line py-6 md:grid-cols-[11em_1fr] md:gap-6">
              <h2 className="text-lg font-bold">
                <time dateTime={date}>{formatDate(date)}</time>
              </h2>
              <UpdateList items={items} />
            </section>
          ))}
        </div>
      </div>
    </CouncilShell>
  );
}
