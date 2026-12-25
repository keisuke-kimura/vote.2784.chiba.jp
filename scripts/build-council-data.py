#!/usr/bin/env python3
"""research/2027-city-council の調査データを、サイト用 JSON（src/data/council/）に変換する。

使い方: python3 scripts/build-council-data.py
調査CSV・プロフィールmdを更新したら再実行する。生成物は手で編集しない。
"""
import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "research" / "2027-city-council"
OUT = ROOT / "src" / "data" / "council"
ROSTER_URL = "https://www.city.funabashi.lg.jp/assembly/004/001/p138768.html"
PHOTO_DIR = ROOT / "public" / "council" / "photos"  # 利用許諾を得た写真のみ <id>.jpg で置く


def rows(rel):
    with open(RES / rel, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def to_int(s):
    try:
        return int(float(s))
    except (TypeError, ValueError):
        return None


SESSION_RE = re.compile(r"令和(\d+)年第(\d+)回(定例会|臨時会)")


def session_key(label):
    """'令和5年第2回定例会' / 'R5-2' → 並べ替え用キー"""
    m = SESSION_RE.search(label)
    if m:
        return (int(m.group(1)), int(m.group(2)), 1 if m.group(3) == "臨時会" else 0)
    m = re.match(r"R(\d+)-(\d+)", label)
    return (int(m.group(1)), int(m.group(2)), 0) if m else (0, 0, 0)


def short_session(label):
    m = SESSION_RE.search(label)
    if not m:
        return label
    return f"R{m.group(1)}年 第{m.group(2)}回{m.group(3)}"


# ---------- プロフィール md ----------
LINK_KEYS = ["公式サイト", "X", "Instagram", "Facebook", "YouTube", "ブログ", "note", "LINE", "TikTok"]


def parse_profile(name):
    """公開用（public-profiles/）があればそれを、なければ調査メモ（profiles/）を読む"""
    public = RES / "members" / "public-profiles" / f"{name}.md"
    memo = RES / "members" / "profiles" / f"{name}.md"
    text = (public if public.exists() else memo).read_text(encoding="utf-8")
    links_text = memo.read_text(encoding="utf-8")  # リンクは調査メモ側にしかない
    head = text.splitlines()[0]
    m = re.match(r"#\s*(.+?)（(.+?)）", head)
    kana = m.group(2) if m else ""
    sections = {}
    for block in re.split(r"\n## ", text)[1:]:
        title, _, body = block.partition("\n")
        items = []
        for line in body.splitlines():
            if not line.strip():
                continue
            depth = (len(line) - len(line.lstrip(" "))) // 2
            s = re.sub(r"^\s*-\s*", "", line).strip()
            if s:
                items.append({"text": s, "depth": min(depth, 2)})
        sections[title.strip()] = items

    sources = []
    for it in sections.get("出典", []):
        # 書式ゆれ: "[1] …" / "1. …"
        sm = re.match(r"(?:\[(\d+)\]|(\d+)\.)\s*(.*)", it["text"])
        if not sm:
            continue
        n, rest = sm.group(1) or sm.group(2), sm.group(3)
        url = re.search(r"https?://[^\s）),、]+", rest)
        label = re.sub(r"https?://[^\s）)]+", "", rest).strip(" ,、")
        label = re.sub(r"（[^）]*取得日[^）]*）", "", label).strip(" 　")
        url = url.group(0) if url else None
        if "members.csv" in label:  # 調査用の中間ファイル名は表示しない
            label, url = "船橋市議会 会派別名簿（令和8年10月29日更新）", url or ROSTER_URL
        label = re.sub(r"\s*※.*$", "", label)  # 調査用の注記
        label = re.sub(r"（[^）]*(?:未確認|未検証|検索結果|抜粋|経由)[^）]*）", "", label)
        label = re.sub(r"\s{2,}", " ", label).strip()
        sources.append({"n": int(n), "label": label, "url": url})

    memo_sections = {}
    for block in re.split(r"\n## ", links_text)[1:]:
        title, _, body = block.partition("\n")
        memo_sections[title.strip()] = [{"text": re.sub(r"^\s*-\s*", "", l).strip()} for l in body.splitlines() if l.strip()]
    links = []
    for it in memo_sections.get("リンク", []):
        lm = re.match(r"([^:：]+)[:：]\s*(.*)", it["text"])
        if not lm:
            continue
        value = lm.group(2).strip()
        url = re.match(r"https?://[^\s）)]+", value)  # 「未確認（…関連動画 URL）」のような注記付きは除外
        if url:
            links.append({"label": lm.group(1).strip(), "url": url.group(0)})

    def sec(*names):
        for n in names:
            if n in sections:
                return sections[n]
        return []

    return {
        "kana": kana,
        "summary": sections_head(text),
        "career": sec("経歴"),
        "policies": sec("掲げている政策・注力分野"),
        "activities": sec("主な活動・実績", "主な活動・実績（本人発信・報道）", "主な活動・実績（本人発信）"),
        "isPublic": public.exists(),
        "news": sec("報道・話題"),
        "election2027": sec("2027年選挙への動き"),
        "links": links,
        "sources": sources,
    }


def sections_head(text):
    """見出し直下（最初の ## より前）の箇条書き"""
    head = text.split("\n## ", 1)[0].splitlines()[1:]
    return [{"text": re.sub(r"^\s*-\s*", "", l).strip(), "depth": 0} for l in head if l.strip()]


# ---------- 本体 ----------
# 政策テーマ（一般質問の項目・議案の件名・立候補予定者の政策を、キーワードで機械的に振り分ける）。
# 1つの項目が複数のテーマに入ることがある。振り分けは目安で、サイトにもそう書く
THEMES = [
    ("kosodate", "子育て・保育", ["子育て", "保育", "児童", "こども", "子ども", "子供", "放課後", "出産", "妊娠", "妊婦", "ヤングケアラー", "ケアリーバー", "虐待", "乳幼児", "幼稚園", "結婚", "母子", "親子", "祖父母手帳", "入学準備", "小1の壁", "プレーパーク", "ベビーカー", "搾乳", "ランドセル"]),
    ("kyoiku", "教育", ["教育", "学校", "教員", "教師", "不登校", "給食", "いじめ", "部活", "図書館", "奨学", "特別支援", "中学", "小学", "高校", "学び", "学習", "PTA", "英語", "学力", "教科書", "卒業", "小規模校", "修学", "インターンシップ", "就学", "GIGA", "青少年"]),
    ("iryo", "医療・健康", ["医療", "病院", "健康", "感染", "ワクチン", "がん", "救急", "保健", "AED", "検診", "健診", "熱中症", "予防接種", "医師", "看護", "栄養", "眼病", "糖尿病", "アレルギー", "骨粗しょう症", "骨密度", "診療", "衛生", "化学物質", "香害", "産後", "フレイル", "狂犬病", "暑さ", "猛暑", "酷暑", "生活習慣病", "ドック", "禁煙", "POTS"]),
    ("fukushi", "福祉・高齢者・障害", ["福祉", "高齢", "介護", "障害", "障がい", "障碍", "生活保護", "認知症", "地域包括", "孤立", "孤独", "ひきこもり", "引きこもり", "貧困", "困窮", "2025年問題", "年金", "シルバー", "バリアフリー", "盲導犬", "発達支援", "成年後見", "重層的支援", "難聴", "合理的配慮", "移動支援", "おひとりさま", "ケア", "居住支援", "生活支援", "暮らしを支える", "療育", "買い物", "手話", "老人", "敬老"]),
    ("bousai", "防災・防犯・安全", ["防災", "災害", "避難", "震災", "地震", "浸水", "水害", "治水", "防犯", "犯罪", "詐欺", "消防", "安全", "シェルター", "闇バイト", "危機管理", "減災", "雨水", "冠水", "急傾斜", "水路", "監視カメラ", "痴漢", "護身", "初動", "Live119", "被災", "ブロック塀", "倒木", "消費者保護"]),
    ("machi", "まちづくり・住まい", ["まちづくり", "街づくり", "都市計画", "区画整理", "再開発", "住宅", "空き家", "空家", "公園", "景観", "土地", "駅前", "上流地区", "団地", "公共施設", "建て替え", "建替", "住まい", "マンション", "居住", "私道", "市有地", "跡地", "社宅", "官舎", "宿舎", "霊園", "墓", "無電柱", "街区", "庁舎", "地籍", "建築", "休憩所", "トイレ", "賃貸", "空き地", "近居同居"]),
    ("kotsu", "交通・道路", ["交通", "道路", "バス", "鉄道", "踏切", "自転車", "渋滞", "歩道", "湾岸道路", "通学路", "モビリティ", "新京成", "東葉", "駐輪", "駐車", "信号", "免許返納", "ゾーン30", "原付", "エスカレーター", "点字ブロック", "駅", "エレベーター"]),
    ("kankyo", "環境・ごみ", ["環境", "ごみ", "ゴミ", "リサイクル", "脱炭素", "温暖化", "気候", "緑", "自然", "動物", "騒音", "水質", "三番瀬", "清掃", "下水", "海老川", "エネルギー", "太陽光", "不法投棄", "カーボン", "エコ", "資源", "ビオトープ", "食品ロス", "ペットボトル", "犬の飼育", "多頭飼育", "鳥獣", "浄化槽", "街路樹", "カミキリ", "燃料", "天然ガス", "薪", "530", "葛飾川", "石油", "河川", "金杉川", "北谷津川", "外来種", "イノシシ", "太陽電池", "廃棄物", "ペット"]),
    ("sangyo", "産業・経済・雇用", ["産業", "経済", "商店", "中小企業", "創業", "起業", "農業", "農地", "漁業", "雇用", "労働", "観光", "インボイス", "物価", "事業者", "就労", "賃金", "地場", "市場", "移動販売", "燃油", "業者", "企業", "地域通貨", "米不足", "商工", "2024年問題", "キャリア", "みどりの食料", "事業継続", "営業", "コワーキング", "民泊", "旅館業", "コメ"]),
    ("gyozai", "行財政・市政運営", ["財政", "予算", "行政改革", "行政サービス", "市役所", "職員", "DX", "デジタル", "AI", "手続", "窓口", "広報", "入札", "契約", "民間提案", "ネーミングライツ", "市政", "条例", "パブリック", "投票", "選挙", "議会", "税", "マイナンバー", "情報公開", "表彰", "財源", "歳入", "基金", "交付金", "事業評価", "内部統制", "組織", "補助金", "地方自治", "政令指定", "市長", "証明書", "公文書", "LINE", "情報メール", "ガバメントクラウド", "Wi-Fi", "ビッグデータ", "郵便", "市民サービス", "接遇", "実施計画", "説明会", "情報提供", "地域手当", "都市ブランド", "シビックプライド", "新紙幣", "アクリル板", "法人の経営", "工事", "指定管理", "PPP", "オープンデータ", "カスハラ", "物品の購入", "看板"]),
    ("jinken", "人権・多様性・平和", ["人権", "差別", "ジェンダー", "男女", "LGBT", "性的", "多様性", "平和", "外国人", "多文化", "共生", "宗教", "ハラスメント", "女性", "戦争", "憲法", "自衛隊", "基地", "演習場", "生理", "共同親権", "核兵器"]),
    ("bunka", "文化・スポーツ・地域活動", ["文化", "芸術", "スポーツ", "音楽", "祭", "町会", "自治会", "市民活動", "ボランティア", "コミュニティ", "公民館", "国際交流", "生涯学習", "ジェッツ", "博物館", "史跡", "市民まつり", "民謡", "美術館", "プラネタリウム", "デフリンピック", "オリンピック", "歴史", "市民協働", "市民団体", "地域力", "交流", "体育", "ミュージック", "メグスパ", "海外派遣"]),
]


def classify(text):
    return [slug for slug, _, kws in THEMES if any(k in text for k in kws)]


# 地域（市の5つの行政ブロック）。一般質問の項目に出てくる町名・駅名で機械的に振り分ける。
# 人名と紛らわしい地名（藤原・小室以外の姓など）や、一般的な語（市場・豊富 など）は外すか、長い形だけにしている。
# 高根木戸・津田沼など地域の境にある駅は入れていない
AREA_KEYWORDS = {
    "nanbu": ("南部", ["湊町", "浜町", "若松", "西浦", "栄町", "潮見町", "高瀬町", "宮本", "東船橋", "駿河台", "本町", "南本町", "海神", "南海神", "東海神", "船橋駅", "南船橋", "大神宮下", "船橋競馬場", "京成船橋"]),
    "seibu": ("西部", ["山野町", "印内", "葛飾", "本郷町", "古作", "西船", "東中山", "二子町", "本中山", "旭町", "前貝塚", "行田", "北本町", "上山町", "馬込", "西船橋", "下総中山", "京成西船", "京成中山", "原木中山", "船橋法典", "法典", "新船橋", "塚田", "馬込沢", "中山競馬場"]),
    "chubu": ("中部", ["夏見", "米ケ崎", "米ヶ崎", "高根町", "金杉", "緑台", "高根台", "芝山", "新高根", "高根公団"]),
    "tobu": ("東部", ["前原", "中野木", "三山", "田喜野井", "習志野台", "二宮", "飯山満", "滝台", "薬円台", "薬園台", "七林", "西習志野", "北習志野"]),
    "hokubu": ("北部", ["二和", "三咲", "八木が谷", "八木ケ谷", "咲が丘", "みやぎ台", "高野台", "松が丘", "大穴", "小室", "小野田", "大神保", "神保町", "車方", "鈴身", "豊富町", "豊富小", "豊富中", "豊富地", "金堀", "楠が山", "古和釜", "坪井", "滝不動", "船橋日大前"]),
}
_all = sorted(((k, slug) for slug, (_, ks) in AREA_KEYWORDS.items() for k in ks), key=lambda x: -len(x[0]))
_rx = re.compile("|".join(re.escape(k) for k, _ in _all))
_map = dict(_all)
def classify_area(text):
    hits = {}
    for m in _rx.finditer(text):
        hits.setdefault(_map[m.group(0)], []).append(m.group(0))
    return hits


def main():
    members = rows("members/members.csv")
    by_id = {m["id"]: m for m in members}

    # 2023 一般選挙 / 2025 補選
    el2023 = {r["members_id"]: r for r in rows("elections/2023-general-election.csv") if r["members_id"]}
    el2025 = {r["members_id"]: r for r in rows("elections/2025-by-election.csv") if r.get("members_id")}

    # 一般質問
    # 市議会だよりをもとにした、質問と市の答えの要旨。号を足したら DAYORI にも足す
    DAYORI = {
        s: (n, f"https://www.city.funabashi.lg.jp/assembly/012/p079413_d/fil/{n}_{s.replace('-', '_')}.pdf")
        for s, n in {
            "R8-3": 269, "R8-2": 268, "R7-4": 266, "R7-3": 265, "R7-2": 264, "R6-4": 262,
            "R6-3": 261, "R6-2": 260, "R5-4": 258, "R5-3": 257, "R5-2": 256,
        }.items()
    }
    names = {m["id"]: m["氏名"] for m in members}
    digests = defaultdict(list)
    for r in rows("council/question-summaries/question-summaries.csv"):
        if names.get(r["議員ID"]) != r["氏名"] or r["会期"] not in DAYORI:
            raise SystemExit(f"question-summaries.csv: 議員か会期が合いません：{r['会期']} {r['議員ID']} {r['氏名']}")
        digests[r["会期"], r["議員ID"]].append({
            "title": r["項目"], "question": r["質問の要旨"], "answer": r["市の答えの要旨"], "page": int(r["市議会だよりのページ"]),
        })

    gq = defaultdict(list)
    for r in rows("council/general-questions/general-questions.csv"):
        if r["議員id"] not in by_id:
            continue
        cancelled = "取りやめ" in (r.get("備考") or "") or "取り下げ" in (r.get("備考") or "")
        gq[r["議員id"]].append({
            "session": r["会期"],
            "date": r["質問日"],
            "minutes": r["質問時間"],
            "topics": [t for t in r["質問項目"].split("；") if t],
            "cancelled": cancelled,
            "source": r["出典URL"],
        })
        if r["会期"] in DAYORI and not cancelled:
            issue, url = DAYORI[r["会期"]]
            gq[r["議員id"]][-1]["digest"] = {"issue": issue, "url": url, "items": digests.pop((r["会期"], r["議員id"]), [])}
    if digests:
        raise SystemExit(f"question-summaries.csv: 一般質問の記録がない人の要旨があります：{list(digests)}")
    gq_summary = {r["議員id"]: r for r in rows("council/general-questions/summary-by-member.csv")}

    # 議決
    items = rows("council/votes/items.csv")
    item_index = {}
    item_list = []
    for r in items:
        key = (r["会期"], r["種別"], r["番号"], r["件名"])
        item_index[key] = len(item_list)
        item_list.append({
            "session": short_session(r["会期"]),
            "date": r["議決日"],
            "kind": r["種別"],
            "no": r["番号"],
            "title": r["件名"],
            "result": r["結果"],
            "unanimous": r["全会一致か"] == "全会一致",
            "source": r["出典URL"].split(" ; ")[0],
        })
    mv = defaultdict(list)
    for r in rows("council/votes/member-votes.csv"):
        if r["議員id"] not in by_id:
            continue
        differs = bool(r.get("会派の態度と異なる"))
        if r["賛否"] != "反対" and not differs:
            continue
        idx = item_index.get((r["会期"], r["種別"], r["番号"], r["件名"]))
        if idx is None:
            continue
        mv[r["議員id"]].append({"item": idx, "vote": r["賛否"], "differs": differs})
    dissent = {r["議員id"]: r for r in rows("council/votes/dissent-summary.csv")}
    used = sorted({v["item"] for lst in mv.values() for v in lst})
    remap = {old: new for new, old in enumerate(used)}
    for lst in mv.values():
        for v in lst:
            v["item"] = remap[v["item"]]
    vote_items = [item_list[i] for i in used]

    # 議案ごとの賛否ページ用（賛否が分かれた案件のみ。全会一致は議員別データがない）
    KIND_CODE = {"議案": "gian", "発議案": "hatsugian", "陳情": "chinjo", "請願": "seigan", "認定": "nintei", "諮問": "shimon"}
    item_rows = {i: r for i, r in enumerate(items)}
    bill_votes = defaultdict(list)
    for r in rows("council/votes/member-votes.csv"):
        idx = item_index.get((r["会期"], r["種別"], r["番号"], r["件名"]))
        if idx is None:
            continue
        bill_votes[idx].append({
            "id": r["議員id"] if r["議員id"] in by_id else None,
            "name": r["氏名"],
            "kaiha": r["会派(当時)"],
            "vote": r["賛否"],
            "differs": bool(r.get("会派の態度と異なる")),
        })
    bills = []
    for idx in sorted(bill_votes, key=lambda i: (item_list[i]["date"], i)):
        r = item_rows[idx]
        it = item_list[idx]
        sm = SESSION_RE.search(r["会期"])
        num = re.search(r"\d+", r["番号"]).group(0)
        slug = f"r{sm.group(1)}-{sm.group(2)}{'r' if sm.group(3) == '臨時会' else ''}-{KIND_CODE[r['種別']]}-{num}{'-keizoku' if '継続審査' in r['件名'] else ''}"
        it["slug"] = slug  # vote-items.json（議員ページ）からもリンクできるように
        vs = bill_votes[idx]
        urls = [u.strip() for u in r["出典URL"].split(" ; ") if u.strip()]
        bills.append({
            **it,
            "slug": slug,
            "pdf": next((u for u in urls if u.endswith(".pdf")), None),
            "submitter": r["提出者"],
            "yesKaiha": [k for k in r["賛成会派"].split("/") if k and k != "なし"],
            "noKaiha": [k for k in r["反対会派"].split("/") if k],
            "yesCount": sum(v["vote"] == "賛成" for v in vs),
            "noCount": sum(v["vote"] == "反対" for v in vs),
            "votes": vs,
        })
    # 議案の要旨（公式の原文をもとに要約したもの）
    summ = {r["slug"]: r for r in rows("council/bill-summaries/summaries.csv")}
    for b in bills:
        s = summ.get(b["slug"])
        b["summary"] = s["要旨"] if s and s["状態"] == "取得済" and s["要旨"] else None
        b["summarySource"] = {"url": s["原文URL"], "kind": s["原文の種類"]} if b["summary"] else None
    slugs = [b["slug"] for b in bills]
    assert len(slugs) == len(set(slugs)), "議案の slug が重複"

    # 政務活動費
    ex = defaultdict(list)
    for r in rows("council/activity-expenses/activity-expenses.csv"):
        if "4月分" in r["年度"]:  # 前任期の分
            continue
        if r["交付単位"] == "会派":
            # 会派がまとめて受け取った分（日本共産党）。金額は会派全体のもので、所属議員それぞれのページに出す
            mids = [m["id"] for m in members if m["会派"] == r["名称"]]
        else:
            mids = [r["members_id"]] if r["members_id"] in by_id else []
        for mid in mids:
            ex[mid].append({
                "year": r["年度"],
                "unit": r["交付単位"],
                "granted": to_int(r["交付額(収入済額)"]),
                "spent": to_int(r["支出額(支出済額合計)"]),
                "remaining": to_int(r["残額(返還額)"]),
                "breakdown": r["主な支出項目(金額順・円)"],
                "note": r["備考"],
                "source": r["出典URL"],
            })

    out_members = []
    for m in members:
        mid = m["id"]
        e = el2023.get(mid)
        b = el2025.get(mid)
        election = None
        if e and e["当落"] == "当選":
            election = {"label": "2023年 一般選挙", "votes": e["得票数"], "rank": to_int(e["順位"]),
                        "party": e["党派"], "status": e["新現元"]}
        elif b:
            election = {"label": "2025年 補欠選挙", "votes": b["得票数"], "rank": to_int(b["順位"]),
                        "party": b.get("選挙公報上の肩書・所属表記(候補者原稿のまま)", ""), "status": "新"}
        d = dissent.get(mid, {})
        s = gq_summary.get(mid, {})
        photo = PHOTO_DIR / f"{mid}.jpg"
        out_members.append({
            "id": mid,
            "name": m["氏名"],
            "kaiha": m["会派"],
            "kaihaRep": m["会派代表"] == "○",
            "term": to_int(m["期数"]),
            "birthYear": to_int(m["生年(西暦)"]),
            "committees": m["常任委員会・役職(名簿表記のまま)"],
            "role": m["議会役職"],
            "website": m["個人サイト"] or None,
            "photo": f"/council/photos/{mid}.jpg" if photo.exists() else None,
            "election": election,
            "generalQuestions": {
                "count": to_int(s.get("一般質問回数")),
                "sessions": to_int(s.get("対象会期数")),
                "topicCount": to_int(s.get("質問項目数(延べ)")),
                "themes": s.get("主なテーマ", ""),
                "note": s.get("備考", ""),
                "list": sorted(gq[mid], key=lambda x: session_key(x["session"]), reverse=True),
            },
            "votes": {
                "target": to_int(d.get("議員別賛否の対象件数")),
                "against": to_int(d.get("反対")),
                "againstMayor": to_int(d.get("うち市長提出議案・認定・諮問への反対")),
                "againstMotion": to_int(d.get("うち発議案への反対")),
                "againstPetition": to_int(d.get("うち請願・陳情への反対(=採択に反対)")),
                "differs": to_int(d.get("会派と異なる投票をした件数")),
                "absent": to_int(d.get("退席")),
                "list": sorted(mv[mid], key=lambda v: vote_items[v["item"]]["date"], reverse=True),
            },
            "expenses": sorted(ex[mid], key=lambda x: x["year"], reverse=True),
            "profile": parse_profile(m["氏名"]),
        })

    STATUS_CHECKED_AT = "2026-12-18"  # 現職全体の出馬・引退の表明を最後に調べた日
    status = {r["id"]: r for r in rows("members/status-2027.csv")}
    for om in out_members:
        st = status.get(om["id"], {})
        s27 = st.get("2027年の状況", "不明")
        if s27.startswith("要確認"):
            # 手がかりはあるが、同一人物か・いつの表明かを確かめきれないもの。理由と出典を添えて「確認中」と出す
            om["status2027"] = {"status": "確認中", "basis": st["根拠"], "source": st["出典URL"].split(" ; ")[0], "checkedAt": st["確認日"]}
        else:
            om["status2027"] = {"status": s27, "basis": st.get("根拠", ""), "source": (st.get("出典URL") or "").split(" ; ")[0] or None}
            # 全体の調査日より後に個別に調べ直した人は、その日付を出す
            if s27 == "不明" and st.get("確認日", "") > STATUS_CHECKED_AT:
                om["status2027"]["checkedAt"] = st["確認日"]

    kaiha_counts = Counter(m["会派"] for m in members)
    meta = {
        "updatedAt": "2026-12-12",  # 現職の議会データの取得日（立候補予定者は candidates.json の checkedAt）
        "seats": 50,
        "current": len(members),
        "kaiha": [{"name": k, "count": v} for k, v in kaiha_counts.most_common()],
        "sessionsInTerm": 12,
        "unanimousCount": sum(1 for r in items if r["全会一致か"] == "全会一致"),
        "statusCheckedAt": STATUS_CHECKED_AT,  # 現職の2027年の出馬・引退の表明を最後に調べた日（candidates/README.md）
        "votesThrough": max(r["議決日"] for r in items),  # 議決データの最新の議決日
    }

    # 2027年の立候補予定者（本人・政党の発表や報道で確認できた人だけ）。五十音順
    cand_path = RES / "candidates" / "candidates-2027.csv"
    candidates = []
    if cand_path.exists():
        # 「不明」「不明（…）」は空として扱う（調査メモには残すが、サイトには出さない）
        known = lambda s: "" if (s or "").strip().startswith("不明") else (s or "").strip()
        split = lambda s, sep: [x.strip() for x in (s or "").split(sep) if known(x)]
        for r in rows("candidates/candidates-2027.csv"):
            alias = re.search(r"（(.*?)）$", r["氏名"].strip())
            cid = r["候補者ID"].strip() or r["現職ID"].strip()
            if not cid:
                raise SystemExit(f"candidates-2027.csv: {r['氏名']} に候補者ID（新人は n01 形式）も現職IDもありません")
            candidates.append({
                # 新人は n01 形式の候補者ID、現職は議員ID。URL に使うので、一度振ったら変えない
                "id": cid,
                "name": re.sub(r"（.*?）$", "", r["氏名"].strip()),
                "alias": alias.group(1) if alias else "",
                "kana": r["よみ"].strip(),
                "kind": r["区分"].strip(),
                "memberId": r["現職ID"].strip() or None,
                "party": r["政党・所属"].strip() or "不明",
                "relation": r["関係"].strip(),
                "age": known(r["年齢・生年"]),
                "career": known(r["経歴（公表分）"]),
                "policies": split(r["掲げる政策（本人の主張・要約）"], " / "),
                "announced": known(r["表明・発表日"]),
                "sources": split(r["出典URL"], " ; "),
                "links": split(r["本人サイト・SNS"], " ; "),
                "checkedAt": r["確認日"].strip(),
            })
        candidates.sort(key=lambda c: c["kana"])

    # 政策テーマごとの集計
    theme_items = {slug: [] for slug, _, _ in THEMES}
    member_theme = defaultdict(Counter)
    for mid, qs in gq.items():
        for q in qs:
            if q["cancelled"]:
                continue
            for topic in q["topics"]:
                for slug in classify(topic):
                    theme_items[slug].append({"m": mid, "d": q["date"], "s": q["session"], "t": topic, "u": q["source"]})
                    member_theme[mid][slug] += 1
    theme_bills = {slug: [] for slug, _, _ in THEMES}
    for b in bills:
        for slug in classify(b["title"]):
            theme_bills[slug].append(b["slug"])
    theme_cands = {slug: [] for slug, _, _ in THEMES}
    for c in candidates:
        for slug in {s for pol in c["policies"] for s in classify(pol)}:
            theme_cands[slug].append(c["name"])
    themes_out = []
    for slug, name, kws in THEMES:
        its = sorted(theme_items[slug], key=lambda x: x["d"], reverse=True)
        themes_out.append({
            "slug": slug, "name": name, "keywords": kws,
            "items": its,
            "members": [{"id": mid, "count": n} for mid, n in Counter(i["m"] for i in its).most_common()],
            "bills": theme_bills[slug],
            "candidates": theme_cands[slug],
        })
    # 地域ごとの集計
    area_rows = rows("areas/areas.csv")
    turnout = rows("areas/polling-turnout-2023.csv")
    area_items = {slug: [] for slug in AREA_KEYWORDS}
    for mid, qs in gq.items():
        for q in qs:
            if q["cancelled"]:
                continue
            for topic in q["topics"]:
                hits = classify_area(topic)
                if len(hits) >= 3:  # 病院や施設を市内全域で並べた項目は、どこか1つの地域の話ではないので外す
                    continue
                for slug, words in hits.items():
                    area_items[slug].append({"m": mid, "d": q["date"], "s": q["session"], "t": topic, "u": q["source"], "w": sorted(set(words))})
    areas_out = []
    for slug, (name, kws) in AREA_KEYWORDS.items():
        ar = [r for r in area_rows if r["地域"] == name]
        tr = [r for r in turnout if r["地域"] == name]
        electors = sum(int(r["当日有権者数"]) for r in tr)
        voters = sum(int(r["投票者総数（期日前・不在者含む）"]) for r in tr)
        stations = []
        for r in ar:
            for s in re.split(r"[／/、]", re.sub(r"（[^）]*）", "", r["主な駅"])):
                s = s.strip()
                if s in ("高根木戸", "津田沼"):
                    s += "（境界付近）"
                if s and s not in stations and "なし" not in s and "遠く" not in s:
                    stations.append(s)
        communities = []
        for r in ar:
            for c in re.split(r"[／・]", r["地区コミュニティ"]):
                if c and c not in communities:
                    communities.append(c)
        its = sorted(area_items[slug], key=lambda x: x["d"], reverse=True)
        areas_out.append({
            "slug": slug, "name": name,
            "communities": communities,
            "towns": [r["町名"] for r in ar],
            "stations": stations,
            "turnout2023": {
                "districts": len(tr), "mixed": sum(1 for r in tr if r["地域判定メモ"] != "単一"),
                "electors": electors, "voters": voters, "rate": round(voters / electors * 100, 2) if electors else None,
            },
            "items": its,
            "members": [{"id": mid, "count": n} for mid, n in Counter(i["m"] for i in its).most_common()],
        })
    all_topics = [t for qs in gq.values() for q in qs if not q["cancelled"] for t in q["topics"]]
    unclassified = sum(1 for tp in all_topics if not classify(tp))
    for om in out_members:
        om["themes"] = [{"slug": s, "count": n} for s, n in member_theme[om["id"]].most_common(4)]
    meta["themeTopicsTotal"] = len(all_topics)
    meta["themeUnclassified"] = unclassified

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "areas.json").write_text(json.dumps(areas_out, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "themes.json").write_text(json.dumps(themes_out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "candidates.json").write_text(json.dumps(candidates, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "members.json").write_text(json.dumps(out_members, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "vote-items.json").write_text(json.dumps(vote_items, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "bills.json").write_text(json.dumps(bills, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"areas={[(a['name'], len(a['items']), a['turnout2023']['rate']) for a in areas_out]} themes={len(themes_out)} unclassified={unclassified}/{len(all_topics)} candidates={len(candidates)} members={len(out_members)} vote_items={len(vote_items)} bills={len(bills)} photos={sum(1 for m in out_members if m['photo'])}")


if __name__ == "__main__":
    main()
