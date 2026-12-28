#!/usr/bin/env python3
"""市選管の開票結果（raw/elections/）から、過去の市議選の全候補者を past-results.csv にまとめる。

2023年と2025年は、党派・新現元まで整理した既存の CSV があるので、ここでは扱わない。
同じ人かどうかの対応（人物ID）は PERSON に手で書く。根拠は elections/README.md。
"""
import csv, html, re, subprocess
from pathlib import Path

E = Path(__file__).resolve().parent.parent / "research/2027-city-council/elections"
RAW = E.parent / "raw/elections"
URL = "https://www.city.funabashi.lg.jp/shisei/senkyo/007/"

# 人物ID → {選挙: 開票結果での表記}
G = ["2007", "2011", "2015", "2019"]
PERSON = {
    "m03": {"2015": "岡田 とおる", "2019": "岡田 とおる"},
    "m04": {"2015": "池沢 みちよ", "2019": "池沢 みちよ"},
    "m05": {"2015": "高橋 けんたろう", "2019": "高橋 けんたろう"},
    "m06": {"2015": "三橋 さぶろう", "2019": "三橋 さぶろう"},
    "m07": {y: "川井 ようき" for y in G},
    "m08": {y: "浦田 秀夫" for y in G},
    "m09": {y: "神田 ひろえい" for y in G},
    "m10": {y: "さいとう 誠" for y in G},
    "m13": {"2019": "上田 みほ"},
    "m14": {"2015": "すずき しんいち", "2019": "すずき しんいち"},
    "m15": {"2015": "木村 おさむ", "2019": "木村 おさむ"},
    "m16": {y: "まつはし こうじ" for y in G[1:]},
    "m17": {y: "はしもと 和子" for y in G},
    "m18": {y: "まつざき ゆうじ" for y in G},
    "m19": {y: "鈴木 いくお" for y in G},
    "m20": {y: "米原 まさと" for y in G[1:]},
    "m23": {"2019": "林 としのり"},
    "m24": {"2015": "藤代 清七郎", "2019": "藤代 清七郎"},
    "m25": {"2015": "小平 奈緒", "2019": "小平 奈緒"},
    "m26": {"2017": "いとう 紀子", "2019": "いとう 紀子"},
    "m27": {"2015": "浅野 けんや", "2019": "浅野 けんや"},
    "m28": {y: "島田 たいぞう" for y in G},
    "m29": {y: "杉川 ひろし" for y in G[1:]},
    "m30": {y: "七戸 俊治" for y in G},
    "m31": {y: "滝口 ひろし" for y in ("2007", "2015", "2019")},
    "m32": {"2007": "すずき 和美", "2011": "すずき 和美", "2015": "鈴木 和美", "2019": "鈴木 和美"},
    "m33": {"2019": "金光 りえ"},
    "m34": {"2019": "神子 そよ子"},
    "m35": {y: "松崎 さち" for y in G[1:]},
    "m36": {y: "金沢 和子" for y in G},
    "m37": {y: "岩井 友子" for y in G},
    "m39": {"2019": "今仲 きい子"},
    "m40": {"2021": "佐藤 つぐみ"},
    "m41": {"2015": "さいとう 和夫", "2019": "さいとう 和夫"},
    "m42": {"2015": "大沢 ひろゆき", "2019": "大沢 ひろゆき"},
    "m43": {"2015": "滝口 一馬", "2019": "滝口 一馬"},
    "m44": {y: "ひいろ 健人" for y in G},
    "m45": {y: "渡辺 けんじ" for y in G},
    "m46": {y: "はまの 太郎" for y in G[1:]},
    "m47": {"2011": "三宅 桂子", "2015": "三宅 桂子"},
    "m48": {y: "佐々木 かつとし" for y in G},
    "m49": {y: "朝倉 みきはる" for y in G},
    "n02": {"2021": "はぎわら 一樹"},
}
# 選挙: (ファイル, 出典ページ, 当選する人数, 候補者数〔議会の概要 Ⅺ選挙〕)
SRC = {
    "2007": ("p001125_2007_kaihyou.html", "p001125.html", 50, 66),
    "2011": ("p013995_2011_H23sigikaihyou.pdf", "p013995.html", 50, 64),
    "2015": ("p036088_2015_kaihyou.html", "p036088.html", 50, 73),
    "2017": ("p053759_2017_kaihyou.html", "p053759.html", 1, 6),
    "2019": ("p069542_2019_kaihyou.html", "p069542.html", 50, 60),
    "2021": ("p090358_2021_kaihyou.html", "p090358.html", 1, 11),
}


def cell(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def from_html(path, by):
    t = path.read_text(encoding="utf-8", errors="replace")
    tables = re.findall(r"<table.*?</table>", t, re.S)
    # 市長選と同じページのときは、2つめの表が市議補選
    t = [x for x in tables if "氏名" in x][1 if by else 0]
    out = []
    for r in re.findall(r"<tr.*?</tr>", t, re.S):
        c = [cell(x) for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]
        if c and c[0].isdigit():
            nums = [i for i, x in enumerate(c) if i > 1 and re.fullmatch(r"[\d,]+(\.\d+)?", x)]
            out.append((int(c[0]), c[1], " ".join(c[2:nums[0]]), c[nums[0]].replace(",", ""), any("当" in x for x in c[nums[0] + 1:])))
    return out


def from_pdf(path):
    t = subprocess.run(["pdftotext", "-layout", str(path), "-"], capture_output=True, text=True, check=True).stdout
    out = [
        (int(a), f"{b} {c}", d, e + (f or "").strip(), None)
        for a, b, c, d, e, f in re.findall(r"(?<!\S)(\d{1,2})\s+([^\s\d]+)\s+([^\s\d]+)\s+([^\s\d]+)\s+(\d{3,5})(\s?\.\d{3})?(?!\d)", t)
    ]
    return sorted(out)


rows = []
for y, (f, page, seats, count) in SRC.items():
    by = seats == 1
    r = from_pdf(RAW / f) if f.endswith("pdf") else from_html(RAW / f, by)
    votes = [float(x[3]) for x in r]
    assert len(r) == count, (y, len(r), count)
    assert [x[0] for x in r] == list(range(1, count + 1)) or votes == sorted(votes, reverse=True), y
    assert votes == sorted(votes, reverse=True), y
    marked = sum(bool(x[4]) for x in r)
    assert marked in (0, seats), (y, marked)
    for i, (rank, name, party, v, won) in enumerate(r):
        pid = [p for p, h in PERSON.items() if h.get(y) == name]
        assert len(pid) <= 1
        v = v.rstrip("0").rstrip(".") if "." in v else v
        assert not marked or bool(won) == (i < seats), (y, name)
        rows.append([y, "補欠選挙" if by else "一般選挙", rank, name, party, v, "当選" if i < seats else "落選", pid[0] if pid else "", URL + page])
for p, h in PERSON.items():
    got = {r[0] for r in rows if r[7] == p}
    assert got == set(h), (p, h, got)
with open(E / "past-results.csv", "w", newline="", encoding="utf-8") as fp:
    w = csv.writer(fp)
    w.writerow(["選挙", "種別", "順位", "氏名(開票結果の表記)", "党派", "得票数", "当落", "人物ID", "出典URL"])
    w.writerows(rows)
print(len(rows), "rows")
