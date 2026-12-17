/** 構造化データ（schema.org）。検索エンジンやAIがページの中身を正しく読み取れるようにする */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // < をエスケープして、データ中の文字列で script が閉じないようにする
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
