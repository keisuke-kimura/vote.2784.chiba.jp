# 議案・発議案・陳情などの要旨（bill-summaries）

船橋市議会で 2023年5月〜2026年11月に議決され、全会一致ではなかった 371件（議案125・陳情140・発議案68・認定34・請願3・諮問1）について、「何についての案件か」を示す短い要旨を、船橋市議会ホームページの公式資料から作りました。

- `summaries.csv` … 1件1行、入力リストと同じ順で全371件
  - 列: `slug,種別,件名,要旨,原文URL,原文の種類,状態,確認日`
  - `状態` は「取得済」か「未取得」。今回は **371件すべて取得済** です（未取得 0件）。
  - `確認日` はすべて 2026-12-18。

## 件数（種別×状態）

| 種別 | 件数 | 取得済 | 未取得 | 要旨の出典 |
|---|---|---|---|---|
| 議案 | 125 | 125 | 0 | 各会期の「議案の概要」ページ |
| 陳情 | 140 | 140 | 0 | 「陳情文書表」から開ける各陳情書PDF（スキャン画像） |
| 発議案 | 68 | 68 | 0 | 各会期の「発議案（議員提出議案）」ページ（意見書案・決議案の全文） |
| 認定 | 34 | 34 | 0 | 市長提出議案の「議案書」PDF（決算の認定の議案本文） |
| 請願 | 3 | 3 | 0 | 「請願陳情文書表」から開ける請願書PDF（スキャン画像） |
| 諮問 | 1 | 1 | 0 | 「議案の概要」ページ |
| 計 | 371 | 371 | 0 | |

## 種類ごとに原文がどこにあるか

出発点は定例会一覧 https://www.city.funabashi.lg.jp/assembly/012/p013787.html 。会期ごとに次のページへのリンクがあります。

- **市長提出の議案・諮問** → 「議案の概要」ページ（HTML）。議案ごとに件名・担当課・概要（何をどう変えるか、施行日）が書かれています。補正予算は補正額と事業別の内訳、当初予算は予算額のみです。追加提出された議案も同じページに載っています。
  - 議案書そのもの（PDF）は「議案（市長提出議案）一覧」 https://www.city.funabashi.lg.jp/assembly/012/p063385.html にあります。
- **認定（決算）** → 「議案の概要」には件名しかないため、上の議案書PDFの「認定第○号」ページ（議案本文）を使いました。`原文URL` には `#page=N` を付けています。
  - 令和7年の公営企業会計3件（地方卸売市場・病院・下水道。`*-keizoku`）は、令和7年第2回定例会に提出され、継続審査を経て第3回定例会で議決されたものです。原文は第2回定例会の議案書 R7-2-3.pdf です。
- **発議案（意見書・決議など）** → 「発議案（議員提出議案）」ページ（HTML）。提出者・賛成者、本文、「記」の要望項目、提出先、理由が全文で載っています。**否決された発議案もこのページに載っていた**ため、会議録に当たる必要はありませんでした（68件すべて見つかりました）。
- **陳情・請願** → 「陳情文書表」（年1回目の定例会などでは「請願陳情文書表」）ページ。委員会ごとに件名が並び、各件の陳情書・請願書がPDFで開けます。PDFは**すべてスキャン画像**（文字データなし）で、提出者欄は黒塗りか省かれています。
  - 陳情・請願の番号は年ごとの通し番号です。今回の140件・3件は、すべて議決された会期と同じ会期の文書表に載っていました。

### 会期ごとのページ

| 会期 | 議案の概要（議案・諮問） | 発議案（議員提出議案）本文 | 陳情文書表（請願・陳情PDFへのリンク） | 認定に使った議案書PDF |
|---|---|---|---|---|
| 令和5年第2回定例会 | https://www.city.funabashi.lg.jp/assembly/001/36/003/p116053.html | https://www.city.funabashi.lg.jp/assembly/001/36/003/p116078.html | https://www.city.funabashi.lg.jp/assembly/001/36/003/p116661.html | — |
| 令和5年第3回定例会 | https://www.city.funabashi.lg.jp/assembly/001/36/004/p118451.html | https://www.city.funabashi.lg.jp/assembly/001/36/004/p118519.html | https://www.city.funabashi.lg.jp/assembly/001/36/004/p118881.html | [gianR5-3.pdf](https://www.city.funabashi.lg.jp/assembly/012/p063385_d/fil/gianR5-3.pdf) |
| 令和5年第4回定例会 | https://www.city.funabashi.lg.jp/assembly/001/36/005/p120837.html | https://www.city.funabashi.lg.jp/assembly/001/36/005/p121032.html | https://www.city.funabashi.lg.jp/assembly/001/36/005/p121468.html | — |
| 令和6年第1回定例会 | https://www.city.funabashi.lg.jp/assembly/001/37/001/p123890.html | https://www.city.funabashi.lg.jp/assembly/001/37/001/p123764.html | https://www.city.funabashi.lg.jp/assembly/001/37/001/p124127.html | — |
| 令和6年第2回定例会 | https://www.city.funabashi.lg.jp/assembly/001/37/002/p126935.html | https://www.city.funabashi.lg.jp/assembly/001/37/002/p126820.html | https://www.city.funabashi.lg.jp/assembly/001/37/002/p127108.html | — |
| 令和6年第3回定例会 | https://www.city.funabashi.lg.jp/assembly/001/37/003/p129424.html | https://www.city.funabashi.lg.jp/assembly/001/37/003/p129428.html | https://www.city.funabashi.lg.jp/assembly/001/37/003/p129420.html | [giansyo.pdf](https://www.city.funabashi.lg.jp/assembly/012/p063385_d/fil/giansyo.pdf) |
| 令和6年第4回定例会 | https://www.city.funabashi.lg.jp/assembly/001/37/004/p131803.html | https://www.city.funabashi.lg.jp/assembly/001/37/004/p131875.html | https://www.city.funabashi.lg.jp/assembly/001/37/004/p132000.html | — |
| 令和7年第1回臨時会 | https://www.city.funabashi.lg.jp/assembly/001/38/05/p133373.html | —（該当なし） | —（該当なし） | — |
| 令和7年第1回定例会 | https://www.city.funabashi.lg.jp/assembly/001/38/01/p134368.html | https://www.city.funabashi.lg.jp/assembly/001/38/01/p134147.html | https://www.city.funabashi.lg.jp/assembly/001/38/01/p134484.html | — |
| 令和7年第2回定例会 | https://www.city.funabashi.lg.jp/assembly/001/38/02/p137935.html | https://www.city.funabashi.lg.jp/assembly/001/38/02/p137969.html | https://www.city.funabashi.lg.jp/assembly/001/38/02/p137967.html | [R7-2-3.pdf](https://www.city.funabashi.lg.jp/assembly/012/p063385_d/fil/R7-2-3.pdf)（継続審査分の認定第1〜3号） |
| 令和7年第3回定例会 | https://www.city.funabashi.lg.jp/assembly/001/38/03/p139522.html | https://www.city.funabashi.lg.jp/assembly/001/38/03/p139523.html | https://www.city.funabashi.lg.jp/assembly/001/38/03/p139519.html | [R7-3-1.pdf](https://www.city.funabashi.lg.jp/assembly/012/p063385_d/fil/R7-3-1.pdf) |
| 令和7年第4回定例会 | https://www.city.funabashi.lg.jp/assembly/001/38/04/p141967.html | https://www.city.funabashi.lg.jp/assembly/001/38/04/p141971.html | https://www.city.funabashi.lg.jp/assembly/001/38/04/p142160.html | — |
| 令和8年第1回定例会 | https://www.city.funabashi.lg.jp/assembly/001/39/02/p144304.html | https://www.city.funabashi.lg.jp/assembly/001/39/02/p144282.html | https://www.city.funabashi.lg.jp/assembly/001/39/02/p144288.html | — |
| 令和8年第2回定例会 | https://www.city.funabashi.lg.jp/assembly/001/39/03/p146659.html | https://www.city.funabashi.lg.jp/assembly/001/39/03/p147195.html | https://www.city.funabashi.lg.jp/assembly/001/39/03/p147398.html | — |
| 令和8年第3回定例会 | https://www.city.funabashi.lg.jp/assembly/001/39/04/p149340.html | https://www.city.funabashi.lg.jp/assembly/001/39/04/p149502.html | https://www.city.funabashi.lg.jp/assembly/001/39/04/p149645.html | [R8-3.pdf](https://www.city.funabashi.lg.jp/assembly/012/p063385_d/fil/R8-3.pdf) |
| 令和8年第4回定例会 | https://www.city.funabashi.lg.jp/assembly/001/39/05/p151363.html | https://www.city.funabashi.lg.jp/assembly/001/39/05/p151944.html | https://www.city.funabashi.lg.jp/assembly/001/39/05/p152368.html | — |

令和8年第4回定例会は、対象になる案件が発議案1件だけでした（陳情文書表のページはありますが、全会一致でない陳情は対象リストにありません）。

## 方法

1. 上の各ページを取得し、本文をテキスト化して、件名の番号（議案第○号・発議案第○号など）ごとに切り分けました。入力リストの全371件が、会期・種別・番号で原文と対応しました。対応の確認として、入力リストの件名と原文の件名を照合しました（表記の揺れ以外の食い違いはありませんでした）。
2. 陳情書・請願書のPDF（143件）は画像だったため、1件につき最初の3ページまでを画像化し、目で読んで願意（何を誰に求めているか）を確認しました。4ページ以上あるPDFは4件（r6-3-chinjo-29、r7-1-chinjo-5、r7-1-chinjo-7、r7-2-chinjo-14）で、どれも冒頭に願意・陳情項目が書かれていました。
3. 要旨は、原文の概要・要旨・「記」の項目・提案理由を言い換えて、1〜3文・120字以内（最長119字）にまとめました。決めたルールは次のとおりです。
   - 評価や意見は書かない。原文の強い表現（「改悪」「無法」など）は要旨では使わず、何を誰に求めるか／何を変えるかを書く。件名は原文どおり `件名` 列に残っています。
   - 陳情の提出者は、本文から個人と分かれば「市民」、団体と分かれば団体名か「団体」と書きました。**陳情書の画像では提出者欄が黒塗りか省かれていることが多く**、どちらか判断できないものは主語を付けずに「〜を求める陳情。」としています。個人名・住所・学校名・町会名など、個人の特定につながる情報は書いていません。
   - 議案の金額は千円単位の原文を「約○億円」などに換算しました。補正予算は主な事業を1〜3個に絞っています。
   - 人事案件の候補者（副市長・教育長など）は公人なので、原文どおり名前を書いています。諮問（審査請求）の請求人は書いていません。
   - 認定（決算）は、議案書の本文（「地方自治法第233条第3項の規定により、令和○年度船橋市○○会計歳入歳出決算を監査委員の意見を付けて議会の認定に付する」）をそのまま言い換えた定型文です。決算額は議案書の表から機械的に取り出すのが難しかったため、入れていません。
4. 作業は複数の担当に分けて行い、最後に件数・順序・字数・個人情報らしい語（「様」「さん」「番地」など）が含まれていないかを確認しました。

ダウンロードした原資料（HTML・PDF・画像）はリポジトリには入れていません。

## 注意点・既知の問題

- **陳情の要旨はスキャン画像を目で読んで作ったもの**です。読み違いの可能性はゼロではありません。サイトに載せる前に、少なくとも一部は原文PDFと突き合わせることを勧めます。手書きの陳情書（r5-2-chinjo-33、r5-3-chinjo-40・43、r7-4-chinjo-40、r8-3-chinjo-20）は特に注意してください。
- **陳情の主語（提出者）がそろっていません。** 上に書いたとおり、提出者が判断できないものは主語なしにしています。表記をそろえるなら、主語を全件で外すのが簡単です。
- **陳情書PDFの中の件名に住所の一部（町名）が書かれているものがあります**（r5-2-chinjo-30、r7-4-chinjo-44）。`件名` 列（陳情文書表の件名）と要旨には入っていませんが、原文PDFへリンクするときは承知しておいてください。
- **r6-3-gian-1** は「補正予算の撤回について」の議決です。要旨は撤回された補正予算の内容と、撤回の承認であることを書いています（「議案の概要」ページの注記による）。
- **r7-1-hatsugian-4** は、提出後に「記」の4の「国庫負担」を「公費負担」に直す訂正があり、本会議で承認されています。HPの本文は訂正前のままなので、要旨ではその項目に触れていません。
- 原文に誤記と思われる箇所がありました（r8-2-hatsugian-4 の提出先「厚生労働臣」、r8-3-hatsugian-3 の地震の日付など）。要旨には影響しない部分です。
- r6-3-chinjo-36 は原文の路線名「東武アーバンライフ線」を、要旨では「東武アーバンパークライン」に直しています。
- 「議案の概要」ページの一部（r7-1-gian-7、r7-4-gian-5、r8-1-gian-8 付近）には、同じ番号の別会期の議案（契約の変更）が報告事項として続けて載っています。要旨ではその部分を使っていません。
- r8-1-gian-63（市長の給料月額の特例）は、減額の幅・期間が「議案の概要」に書かれていないため、要旨にも入れていません。必要なら議案書で確認してください。
- 当初予算の要旨は「予算額は約○億円」だけです。主な事業の説明は「議案の概要」に載っていないためです。

## 追加（2026-12-21）

令和8年第4回定例会の 2026-12-18 議決分のうち全会一致でなかった27件（議案7・発議案5・陳情15）を追加し、計398件になりました（すべて取得済、確認日 2026-12-21）。
- 議案は「議案の概要」p151363、発議案は p151944、陳情は陳情文書表 p152368 の各陳情書PDF（p152368_d/fil/25.pdf〜39.pdf）から作成。
- 指定管理の議案第9・10・12・13号には、同じ定例会の補正予算にある指定管理料の債務負担行為（令和8〜13年度、限度額）を1文添えた。これは債務負担の期間で、指定期間そのものではない（原文に指定期間の記載なし）。
- 陳情第34号の地名「楠が山町須賀神社付近」は、原本PDF（34.pdf）を300dpiで読み直して陳情書の表記どおりであることを確認した（2026-12-21）。なお市の民俗資料（p022130_d/fil/ALL.pdf）では須賀神社の所在地は「船橋市神保町102」。要旨は陳情者の表記のままにしている。
