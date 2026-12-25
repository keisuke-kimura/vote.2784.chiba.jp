// 一般質問を会期ごとに並べる。市議会だよりをもとにした質問と答えの要旨がある会期は、その下に開いて読めるようにする
import { ext } from './ui';
import type { GeneralQuestion } from '@/types/council';

const LABEL = 'text-sm font-bold leading-7';

function Digest({ q, open }: { q: GeneralQuestion; open: boolean }) {
  const d = q.digest;
  if (!d) return null;
  if (d.items.length === 0) return <p className="mt-3 text-sm text-ink-sub">市議会だより（{d.issue}号）に、この質問の掲載はありません。</p>;
  return (
    <details open={open} className="group mt-4 rounded-2xl bg-sea-tint">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 py-2 font-bold text-key [&::-webkit-details-marker]:hidden">
        <svg viewBox="0 0 20 20" className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true">
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        質問と市の答え（{d.items.length}件）
      </summary>
      <div className="space-y-3 px-3 pb-3 sm:px-4 sm:pb-4">
        {d.items.map((it) => (
          <div key={it.title} className="rounded-xl bg-white px-4 py-3">
            <h4 className="font-bold">{it.title}</h4>
            <dl className="mt-1 grid gap-x-3 sm:grid-cols-[5em_1fr] sm:gap-y-1">
              <dt className={LABEL}>質問</dt>
              <dd>{it.question}</dd>
              <dt className={`${LABEL} mt-1 sm:mt-0`}>市の答え</dt>
              <dd>{it.answer}</dd>
            </dl>
            <p className="mt-1 text-sm">
              <a href={`${d.url}#page=${it.page}`} {...ext} className="link">
                市議会だより{d.issue}号 {it.page}ページ（PDF）
              </a>
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}

export default function QuestionList({ list, sessionLabel }: { list: GeneralQuestion[]; sessionLabel: (s: string) => string }) {
  const latest = list.find((q) => q.digest?.items.length); // 長くなりすぎないよう、いちばん新しい会期だけ開いておく
  return (
    <ul className="border-t border-line">
      {list.map((q) => (
        <li key={q.session + q.date} className="grid gap-x-6 gap-y-2 border-b border-line py-5 md:grid-cols-[11em_minmax(0,1fr)]">
          <div>
            <h3 className="font-bold">{sessionLabel(q.session)}</h3>
            <p className="text-sm tabular-nums text-ink-sub">
              {q.date ? q.date.replaceAll('-', '/') : '—'}
              {q.cancelled && '（取りやめ）'}
            </p>
            <p className="text-sm">
              <a href={q.source} {...ext} className="link">
                通告書
              </a>
            </p>
          </div>
          <div>
            <ul className="list-disc pl-5 marker:text-ink-muted">
              {q.topics.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <Digest q={q} open={q === latest} />
          </div>
        </li>
      ))}
    </ul>
  );
}
