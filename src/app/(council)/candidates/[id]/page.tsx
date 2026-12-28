import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL, seo } from '@/lib/seo';
import { personImage } from '@/lib/personImage';
import JsonLd from '@/components/JsonLd';
import CouncilShell, { CONTAINER } from '@/components/council/CouncilShell';
import { ButtonLink, Section, ext } from '@/components/council/ui';
import { PastResultsList } from '@/components/council/Elections';
import { CandidacyPolicies, CandidacyStatus, KindTag } from '@/components/council/Candidacy';
import { candidatePath, candidates2027, candidatesWithPage, getCandidate, host } from '@/data/council/candidates';

type PageProps = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return candidatesWithPage.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const c = getCandidate(id);
  if (!c) return {};
  return seo(
    `${c.name}（${c.kind}・${c.party}）- 船橋市議選 2027 立候補予定者`,
    `2027年の船橋市議会議員選挙に立候補を予定している${c.name}さん（${c.kind}、${c.party}）の、立候補の状況、訴えている政策、経歴、本人の発信を出典つきでまとめています。`,
    personImage(c.id, `${c.name}（${c.kind}・船橋市議選 立候補予定者、${c.party}）`),
  );
}

export default async function CandidatePage({ params }: PageProps) {
  const { id } = await params;
  const c = getCandidate(id);
  if (!c) notFound();

  const sameParty = c.party === '無所属' ? [] : candidates2027.filter((o) => o.party === c.party && o.id !== c.id);

  return (
    <CouncilShell
      current="candidates"
      breadcrumbs={[{ label: 'トップ', href: '/' }, { label: '立候補予定者', href: '/candidates' }, { label: c.name }]}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: `${SITE_URL}/candidates/${c.id}`,
          dateModified: c.checkedAt,
          mainEntity: {
            '@type': 'Person',
            name: c.name,
            alternateName: [c.kana, c.alias].filter(Boolean),
            ...(c.party && c.party !== '無所属' ? { affiliation: { '@type': 'Organization', name: c.party } } : {}),
            ...(c.links.length ? { sameAs: c.links } : {}),
            description: `2027年の船橋市議会議員選挙の立候補予定者（${c.kind}、${c.party}${c.relation ? `・${c.relation}` : ''}）`,
          },
        }}
      />

      <div className={`${CONTAINER} pt-6 pb-4`}>
        <p className="text-ink-sub">{c.kana}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-[32px] font-bold leading-[1.4] sm:text-[36px]">{c.name}</h1>
          <KindTag kind={c.kind} />
        </div>
        {c.alias && <p className="mt-1 text-ink-sub">「{c.alias}」の表記も使われています</p>}
        <p className="mt-2 text-lg">
          {c.party}
          {c.relation && <span className="text-ink-sub">（{c.relation}）</span>}
        </p>
      </div>

      <div className={CONTAINER}>
        <Section accent="sun" id="status" title="立候補の状況">
          <div className="max-w-[720px]">
            <CandidacyStatus c={c} />
          </div>
        </Section>

        <Section accent="sun" id="policies" title="訴えている政策">
          <CandidacyPolicies c={c} />
        </Section>

        <Section accent="sea" id="career" title="経歴">
          <dl className="grid max-w-[720px] grid-cols-[7em_1fr] border-t border-line text-[15px]">
            <dt className="border-b border-line py-2 text-ink-sub">年齢・生年</dt>
            <dd className="border-b border-line py-2">{c.age || <span className="text-ink-sub">公表された情報は確認できていません</span>}</dd>
            <dt className="border-b border-line py-2 text-ink-sub">経歴</dt>
            <dd className="border-b border-line py-2">{c.career || <span className="text-ink-sub">公表された情報は確認できていません</span>}</dd>
          </dl>
          <p className="mt-3 text-sm text-ink-sub">本人や政党が公表している範囲だけを載せています。かっこ内は、その情報が載っていた場所です。</p>
          <div className="mt-6 empty:hidden">
            <PastResultsList id={c.id} />
          </div>
        </Section>

        <Section accent="coral" id="links" title="本人の発信" note="本人のサイトやSNSです。リンク先は外部サイトです。">
          {c.links.length === 0 ? (
            <p className="text-ink-sub">本人のサイトやSNSは、まだ確認できていません（{c.checkedAt}時点）。</p>
          ) : (
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {c.links.map((u) => (
                <li key={u}>
                  <a href={u} {...ext} className="link">
                    {host(u)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* 新人には議会での記録がないので出さない */}
        {c.kind !== '新人' && (
          <Section accent="leaf" id="council" title="議会での記録">
            <p>今の任期（2023年5月から）の船橋市議会の記録はありません。</p>
            <p className="mt-2">
              いまの議員がどの議案に賛成・反対したかは、「議案で比べる」で自分の考えと並べて見られます。
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/match">議案で比べる</ButtonLink>
              <ButtonLink href="/members" variant="secondary">
                議員一覧
              </ButtonLink>
            </div>
          </Section>
        )}

        <Section accent="sea" id="sources" title="出典" note={`確認した日：${c.checkedAt}`}>
          <ol className="space-y-1.5 text-sm">
            {c.sources.map((u, i) => (
              <li key={u} className="break-all">
                [{i + 1}]{' '}
                <a href={u} {...ext} className="link">
                  {u}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-ink-sub">
            内容の誤りや、新しい発表に気づいたら知らせてください。告示後は、選挙管理委員会が発表する立候補者の情報に置き換えます。
          </p>
        </Section>

        <div className="border-t border-line pt-6 pb-2">
          {sameParty.length > 0 && (
            <>
              <p className="font-bold">同じ{c.party}の立候補予定者</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {sameParty.map((o) => (
                  <li key={o.id}>
                    <Link href={candidatePath(o)} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 leading-9 hover:bg-sun-tint">
                      <span className="font-bold text-key">{o.name}</span>
                      <span className="text-sm text-ink-sub">{o.kind}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-6">
            <Link href="/candidates" className="link">
              立候補予定者の一覧に戻る
            </Link>
          </p>
        </div>
      </div>
    </CouncilShell>
  );
}
