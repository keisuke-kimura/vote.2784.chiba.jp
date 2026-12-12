# research/ — 選挙情報サイトの調査資料

サイトに載せる前の**一次資料・調査データ**を置く場所。アプリ本体（`src/`）からは直接参照しない。
サイトに組み込むときは、ここで整えたデータを `src/data/` に変換して取り込む。

| ディレクトリ | 内容 |
|---|---|
| `2025-mayor/` | 2025年6月 船橋市長選挙の元データ（旧リポジトリ直下のCSVを移動） |
| `2027-city-council/` | 2027年春 船橋市議会議員一般選挙に向けた現職議員の調査 |

## 運用ルール
- 各データには**出典URLと取得日**を付ける。推測で埋めず、分からないものは「不明」と書く。
- 本人の主張（公約・自己紹介）と、客観的な記録（議事録・議決・選挙結果）は区別して書く。
- 自宅住所・私的な電話番号など、公開されていても選挙情報として不要な個人情報は載せない。
- `*/raw/` は再取得できる一次資料（HTML/PDF）のローカル保存。容量が大きいため git には入れない（`.gitignore` 済み）。

## サイトへの取り込み（2027年市議選）
```
research/2027-city-council/*.csv, members/profiles/*.md
        │  python3 scripts/build-council-data.py
        ▼
src/data/council/{members,vote-items,meta}.json   ← 生成物。手で編集しない
        ▼
/council, /council/members, /council/members/[id]
```
- 出馬状況は `members/status-2027.csv`（根拠・出典付き）を手で更新してから再生成する。
- 顔写真は利用許諾を得たものだけを `public/council/photos/<id>.jpg` に置いて再生成すると表示される（写真がない議員は写真枠ごと出さない）。許可申請の下書き: `2027-city-council/photo-permission-request.md`
