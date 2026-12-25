import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import Link from 'next/link';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { PageHeader, Section, ext } from '@/components/council/ui';
import { candidatePath, candidates2027, host } from '@/data/council/candidates';
import { ELECTION_2027 } from '@/data/council';
import CandidateFilter from '@/components/council/CandidateFilter';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = seo(
  '立候補予定者（候補者）一覧 - 船橋市議選 2027',
  '2027年の船橋市議会議員選挙（船橋市議選）に立候補を表明している人の一覧です。新人・現職の別、所属、本人が掲げる政策を、本人・政党の発表や報道をもとに出典つきでまとめています。',
);

const KINDS = ['新人', '現職', '元職'] as const;
const KIND_TINT: Record<string, string> = { 新人: 'bg-sun', 現職: 'bg-sea-tint', 元職: 'bg-leaf-tint' };


export default function CandidatesPage() {
  const list = candidates2027;
  const checkedAt = list.map((c) => c.checkedAt).sort().at(-1);
  const counts = KINDS.map((k) => [k, list.filter((c) => c.kind === k).length] as const).filter(([, n]) => n > 0);

  return (
    <CouncilShell current="candidates" breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '立候補予定者' }]}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: '2027年 船橋市議会議員選挙の立候補予定者',
          description: '政党の発表、本人のサイトやSNS、報道で立候補の表明が確認できた人。五十音順。',
          numberOfItems: list.length,
          itemListOrder: 'https://schema.org/ItemListOrderAscending',
          itemListElement: list.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Person',
              name: c.name,
              url: `${SITE_URL}${candidatePath(c)}`,
              ...(c.party && c.party !== '無所属' ? { affiliation: { '@type': 'Organization', name: c.party } } : {}),
              ...(c.links.length ? { sameAs: c.links } : {}),
            },
          })),
        }}
      />
      <PageHeader
        title="立候補予定者"
        lead={
          <>
            <p>
              2027年の船橋市議会議員選挙に立候補を表明している人です。政党の発表、本人のサイトやSNS、報道で確認できた人だけを載せています。正式な立候補者は、告示日（{ELECTION_2027.noticeDay}の見込み）の届け出で決まります。
            </p>
            <p className="mt-2">
              並びは五十音順です。政策は本人が掲げているものを短くまとめたもので、このサイトでは内容を検証していません。
            </p>
            <p className="mt-3 rounded-xl bg-notice px-4 py-3 text-[15px]">
              <strong>いまの一覧は、立候補者全体の一部です。</strong>前回は73人が立候補しました。公認・予定候補を早く発表した政党の人が多く載っていますが、これはサイトが選んだ結果ではなく、発表の時期の違いによるものです。表明が確認でき次第、政党・会派を問わず追加します。
            </p>
          </>
        }
      >
        {list.length > 0 && (
          <p className="mt-5 flex flex-wrap items-center gap-2 font-bold">
            <span className="text-lg">{list.length}人</span>
            {counts.map(([k, n]) => (
              <span key={k} className={`rounded-full px-3 text-sm leading-7 text-ink ${KIND_TINT[k]}`}>
                {k} {n}人
              </span>
            ))}
            {checkedAt && <span className="text-sm font-normal text-ink-sub">（{checkedAt}時点）</span>}
          </p>
        )}
      </PageHeader>

      <div className={CONTAINER}>
        {list.length === 0 ? (
          <p className="rounded-2xl bg-surface p-6">いま確認できている立候補予定者はいません。</p>
        ) : (
          <CandidateFilter
            items={list.map((c) => ({
              id: c.id,
              name: c.name,
              alias: c.alias,
              kana: c.kana,
              kind: c.kind,
              party: c.party,
              card: (
                <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-xs text-ink-sub">{c.kana}</span>
                    <Link href={candidatePath(c)} className="link text-xl font-bold">
                      {c.name}
                    </Link>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 text-sm font-bold leading-7 text-ink ${KIND_TINT[c.kind] ?? 'bg-surface'}`}>
                    {c.kind}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-[5.5em_1fr] gap-y-1 text-[15px]">
                  <dt className="text-ink-sub">所属</dt>
                  <dd>
                    {c.party}
                    {c.relation && c.relation !== '不明' && <span className="block text-sm text-ink-sub">{c.relation}</span>}
                  </dd>
                  {c.age && (
                    <>
                      <dt className="text-ink-sub">年齢</dt>
                      <dd>{c.age}</dd>
                    </>
                  )}
                  {c.career && (
                    <>
                      <dt className="text-ink-sub">経歴</dt>
                      <dd>{c.career}</dd>
                    </>
                  )}
                  {c.announced && (
                    <>
                      <dt className="text-ink-sub">表明・発表</dt>
                      <dd>{c.announced}</dd>
                    </>
                  )}
                </dl>
                {c.policies.length === 0 && (
                  <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm text-ink-sub">
                    2027年に向けた政策の発表は、まだ確認できていません。
                    {c.memberId && (
                      <>
                        これまでの主張は
                        <Link href={`/members/${c.memberId}#policies`} className="link">
                          議員ページ
                        </Link>
                        にあります。
                      </>
                    )}
                  </p>
                )}
                {c.policies.length > 0 && (
                  <div className="mt-4 rounded-xl bg-sun-tint px-4 py-3">
                    <p className="text-sm font-bold">本人が掲げる政策</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5">
                      {c.policies.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="mt-4">
                  <Link href={candidatePath(c)} className="link font-bold">
                    {c.memberId ? `${c.name}さんの議員ページ（議会での記録つき）` : `${c.name}さんのページ`}
                  </Link>
                </p>
                <div className="mt-auto pt-4 text-sm">
                  {c.links.length > 0 && (
                    <p className="flex flex-wrap gap-x-4 gap-y-1">
                      {c.links.map((u) => (
                        <a key={u} href={u} {...ext} className="link">
                          {host(u)}（本人）
                        </a>
                      ))}
                    </p>
                  )}
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-ink-sub">
                    出典：
                    {c.sources.map((u, i) => (
                      <a key={u} href={u} {...ext} className="link">
                        {host(u)}
                        {c.sources.length > 1 && `［${i + 1}］`}
                      </a>
                    ))}
                  </p>
                </div>
                </>
              ),
            }))}
          />
        )}

        <Section accent="leaf" title="このページについて" className="mt-8">
          <ul className="list-disc space-y-2 pl-5">
            <li>載せる基準は、政党の公認・推薦・予定候補の発表、本人のサイトやSNSでの表明、報道のいずれかで、船橋市議選への立候補が確認できることです。うわさや「検討中」の段階の人は載せていません。</li>
            <li>現職の議員で、まだ表明が確認できていない人は載せていません。現職の一覧は<Link href="/members" className="link">議員一覧</Link>にあります。</li>
            <li>載っていない予定者や、内容の誤りに気づいたら知らせてください。告示後は、選挙管理委員会が発表する立候補者の一覧に置き換えます。</li>
          </ul>
        </Section>
      </div>
    </CouncilShell>
  );
}
