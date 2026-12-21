#!/usr/bin/env python3
"""議決結果ページ（HTML）から、指定した議決日の案件を items.csv / member-votes.csv に追加し、
dissent-summary.csv を member-votes.csv から作り直す。

議員別の賛否 PDF がまだ公開されていない議決日に使う。議員ごとの賛否は、
ページに載っている「会派ごとの態度（可=…）」「会派内の例外注記」「退席=」「会派構成の（欠席）（議長）」
から組み立てる。これまでの全会期で、この組み立て方は議員別 PDF と全件一致している（votes/README.md）。

使い方:
  python3 scripts/import-votes-html.py 令和8年第4回定例会 2026-12-18 \
      research/2027-city-council/raw/votes/p152346.html https://www.city.funabashi.lg.jp/assembly/001/39/05/p152346.html \
      research/2027-city-council/raw/votes/hatsugi/p151944.html https://www.city.funabashi.lg.jp/assembly/001/39/05/p151944.html
  python3 scripts/import-votes-html.py --summary-only   # dissent-summary.csv の作り直しだけ
"""
import csv
import html
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "research/2027-city-council"
VOTES = ROOT / "council/votes"
YES_RESULTS = {"可決", "採択", "採択送付", "認定", "同意", "承認", "異議なし", "撤回承認"}
NOTE = "議員別賛否PDF未公開のため、議決結果ページの会派別の態度・注記・退席・欠席から算出"


def text_of(path):
    t = Path(path).read_text(encoding="utf-8")
    t = re.sub(r"<script.*?</script>", "", t, flags=re.S)
    s = html.unescape(re.sub(r"<[^>]+>", "\n", t))
    s = s.replace("\u3000", " ")
    return [ln.strip() for ln in s.split("\n") if ln.strip()]


def read_csv(name):
    with open(VOTES / name, encoding="utf-8") as f:
        r = csv.DictReader(f)
        return r.fieldnames, list(r)


def write_csv(name, fields, rows):
    with open(VOTES / name, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)


def parse_composition(lines, date_label):
    """会派構成（指定日）→ {氏名: 会派}, 議長, 欠席者, {※n: 氏名}"""
    i = lines.index("会派構成")
    j = lines.index(date_label, i)
    members, chair, absent, marks = {}, None, set(), {}
    k = j + 1
    while k < len(lines) and not lines[k].startswith("（注）"):
        m = re.match(r"(.+?)（(\d+)人）$", lines[k])
        if m:
            kaiha = m.group(1)
            for raw in re.split(r"、", lines[k + 1]):
                name = re.sub(r"（.*?）", "", raw).strip()
                members[name] = kaiha
                if "（議長）" in raw:
                    chair = name
                if "（欠席）" in raw:
                    absent.add(name)
                mm = re.search(r"（(※\d+)）", raw)
                if mm:
                    marks[mm.group(1)] = name
            k += 2
        else:
            k += 1
    return members, chair, absent, marks


def parse_items(lines, date_heading):
    """指定の「令和○年○月○日議決」見出しの下の案件"""
    start = lines.index(date_heading)
    out, kind = [], None
    k = start + 1
    while k < len(lines):
        ln = lines[k]
        if re.match(r"令和\d+年\d+月\d+日議決$", ln) or ln == "会派構成":
            break
        m = re.match(r"(議案|発議案|陳情|請願|認定|諮問)第(\d+)号\s*(.+)$", ln)
        if m:
            it = {"kind": m.group(1), "no": f"第{m.group(2)}号", "title": re.sub(r"\s+", " ", m.group(3)).strip(), "extra": []}
            res = lines[k + 1]
            rm = re.match(r"(.+?)(（全）)?\s*\|\s*(可|採|認|同|継|異議なし)=(.*)$", res)
            assert rm, res
            it["result"], it["unanimous"], it["yes"] = rm.group(1).strip(), bool(rm.group(2)), rm.group(4).strip()
            k += 2
            while k < len(lines) and (lines[k].startswith("退席=") or lines[k].startswith("除斥=") or lines[k].startswith("（")):
                it["extra"].append(lines[k])
                k += 1
            out.append(it)
            continue
        k += 1
    return out


def submitters(lines):
    out = {}
    for k, ln in enumerate(lines):
        m = re.match(r"発議案第(\d+)号", ln)
        if m and k + 2 < len(lines) and lines[k + 1].startswith("（提出者）"):
            sub = lines[k + 1].replace("（提出者）", "")
            sup = lines[k + 2].replace("（賛成者）", "") if lines[k + 2].startswith("（賛成者）") else ""
            out[f"第{m.group(1)}号"] = f"提出者:{sub}／賛成者:{sup}" if sup else f"提出者:{sub}"
    return out


def label(kaiha, name):
    return f"無所属({name})" if kaiha == "無所属" else kaiha


def import_day(session, date, page, page_url, hpage, hpage_url):
    lines = text_of(page)
    y, mo, d = date.split("-")
    reiwa = int(y) - 2018
    members, chair, absent, marks = parse_composition(lines, f"令和{reiwa}年{int(mo)}月{int(d)}日")
    items = parse_items(lines, f"令和{reiwa}年{int(mo)}月{int(d)}日議決")
    subs = submitters(text_of(hpage)) if hpage else {}
    mfields, mrows = read_csv("../../members/members.csv")
    ids = {r["氏名"]: r["id"] for r in mrows}
    missing = [n for n in members if n not in ids]
    assert not missing, f"名簿にない議員: {missing}"

    ifields, irows = read_csv("items.csv")
    vfields, vrows = read_csv("member-votes.csv")
    have = {(r["会期"], r["種別"], r["番号"], r["件名"]) for r in irows}
    added_items = added_votes = 0
    for it in items:
        key = (session, it["kind"], it["no"], it["title"])
        if key in have:
            continue
        yes_tokens = [] if it["yes"] == "なし" else it["yes"].split("/")
        yes_names = set()
        for tok in yes_tokens:
            if tok.startswith("※"):
                yes_names.add(marks[tok])
            else:
                yes_names.update(n for n, k in members.items() if k == tok)
        leave = set()
        exceptions = {}
        for ex in it["extra"]:
            if ex.startswith("退席=") or ex.startswith("除斥="):
                kind = ex[:2]
                for n in ex[3:].split("、"):
                    leave.add((n.strip(), kind))
            else:
                for m in re.finditer(r"「([^」]+)」の(.+?)は(可決|否決|採択|不採択|認定|不認定|同意|不同意)", ex):
                    for n in m.group(2).split("、"):
                        exceptions[n.strip()] = m.group(3) in YES_RESULTS
        votes = []
        for name, kaiha in members.items():
            kaiha_yes = name in yes_names
            if name == chair:
                v = "議長（表決権なし）"
            elif name in absent:
                v = "欠席"
            elif any(n == name for n, _ in leave):
                v = next(k for n, k in leave if n == name)
            elif name in exceptions:
                v = "賛成" if exceptions[name] else "反対"
            else:
                v = "賛成" if kaiha_yes else "反対"
            differs = kaiha != "無所属" and v in ("賛成", "反対") and (v == "賛成") != kaiha_yes
            votes.append((name, kaiha, v, differs))
        assert all(n in members for n in exceptions), exceptions
        if it["unanimous"]:
            assert all(v in ("賛成", "議長（表決権なし）", "欠席", "退席", "除斥") for _, _, v, _ in votes), it
        yes_lbl = "/".join(
            [t for t in yes_tokens if not t.startswith("※")] + [label("無所属", marks[t]) for t in yes_tokens if t.startswith("※")]
        ) or "なし"
        no_side = []
        for kaiha in dict.fromkeys(members.values()):
            if kaiha == "無所属":
                continue
            if kaiha not in yes_tokens and any(v == "反対" and k == kaiha for _, k, v, _ in votes):
                no_side.append(kaiha)
        no_side += [label("無所属", n) for n, k, v, _ in votes if k == "無所属" and v == "反対"]
        leave_lbl = [x for x in it["extra"] if x.startswith(("退席=", "除斥="))]
        if absent:
            leave_lbl.append("欠席=" + "、".join(sorted(absent)))
        split = []
        for kaiha in dict.fromkeys(members.values()):
            if kaiha == "無所属":
                continue
            c = Counter(v for _, k, v, _ in votes if k == kaiha)
            if c["賛成"] and c["反対"]:
                split.append(f"{kaiha}(賛{c['賛成']}/反{c['反対']})")
        notes = " ".join(x for x in it["extra"] if x.startswith("（"))
        if split:
            notes = (notes + " " if notes else "") + "会派内で賛否分裂: " + "、".join(split)
        notes = (notes + " " if notes else "") + f"［{NOTE}］"
        urls = [page_url] + ([hpage_url] if it["kind"] == "発議案" and hpage_url else [])
        irows.append({
            "会期": session, "議決日": date, "種別": it["kind"], "番号": it["no"], "件名": it["title"],
            "結果": it["result"], "全会一致か": "全会一致" if it["unanimous"] else "賛否分かれる",
            "賛成会派": yes_lbl, "反対会派": "/".join(no_side) if not it["unanimous"] else "",
            "退席等": " ".join(leave_lbl), "提出者": subs.get(it["no"], "") if it["kind"] == "発議案" else "",
            "出典URL": " ; ".join(urls), "備考": notes,
        })
        added_items += 1
        if it["unanimous"]:
            continue
        for name, kaiha, v, differs in votes:
            vrows.append({
                "会期": session, "種別": it["kind"], "番号": it["no"], "件名": it["title"],
                "議員id": ids[name], "氏名": name, "会派(当時)": kaiha, "賛否": v, "出典URL": page_url,
                "議決日": date, "議決結果": it["result"], "会派の態度と異なる": "はい" if differs else "",
            })
            added_votes += 1
    write_csv("items.csv", ifields, irows)
    write_csv("member-votes.csv", vfields, vrows)
    print(f"items +{added_items}  member-votes +{added_votes}  (案件 {len(items)} 件を読み取り)")


KIND_ORDER = {"議案": 0, "認定": 1, "諮問": 1, "請願": 2, "陳情": 3, "発議案": 4}


def rebuild_summary():
    sfields, srows = read_csv("dissent-summary.csv")
    _, vrows = read_csv("member-votes.csv")
    _, mrows = read_csv("../../members/members.csv")
    cur = {r["id"]: r["会派"] for r in mrows}
    by = defaultdict(list)
    for r in vrows:
        by[(r["議員id"], r["氏名"])].append(r)
    out = []
    for s in srows:
        mid = s["議員id"]
        rs = by.get((mid, s["氏名"]), [])
        c = Counter(r["賛否"] for r in rs)
        opp = [r for r in rs if r["賛否"] == "反対"]
        diff = [r for r in rs if r["会派の態度と異なる"] == "はい"]
        fmt = lambda r: f"{r['会期']} {r['種別']}{r['番号']}「{r['件名']}」({r['議決結果']})"
        main = sorted(opp, key=lambda r: (KIND_ORDER.get(r["種別"], 9), 0 if r["議決結果"] == "可決" else 1))  # 同順位はファイル順（日付順）
        new = dict(s)
        new.update({
            "現会派": cur.get(mid, s["現会派"]),
            "議員別賛否の対象件数": str(len(rs)),
            "賛成": str(c["賛成"]), "反対": str(c["反対"]), "退席": str(c["退席"]), "欠席": str(c["欠席"]),
            "除斥": str(c["除斥"]), "議長として表決なし": str(c["議長（表決権なし）"]),
            "反対した件数": str(len(opp)),
            "うち市長提出議案・認定・諮問への反対": str(sum(r["種別"] in ("議案", "認定", "諮問") for r in opp)),
            "うち発議案への反対": str(sum(r["種別"] == "発議案" for r in opp)),
            "うち請願・陳情への反対(=採択に反対)": str(sum(r["種別"] in ("請願", "陳情") for r in opp)),
            "会派と異なる投票をした件数": str(len(diff)),
            "主な反対案件": " ｜ ".join(fmt(r) for r in main[:5]),
            "会派と異なる投票をした案件(例)": " ｜ ".join(f"{fmt(r)}[{r['賛否']}]" for r in diff[:5]),
        })
        out.append(new)
    return sfields, srows, out


if __name__ == "__main__":
    if sys.argv[1:2] == ["--check-summary"]:
        f, before, after = rebuild_summary()
        bad = [(b["議員id"], k, b[k], a[k]) for b, a in zip(before, after) for k in f if k != "備考" and b[k] != a[k]]
        print(f"作り直しと既存の差分: {len(bad)} 件")
        for x in bad[:20]:
            print(x)
        sys.exit(0)
    if sys.argv[1:2] != ["--summary-only"]:
        import_day(*sys.argv[1:7])
    f, _, after = rebuild_summary()
    write_csv("dissent-summary.csv", f, after)
    print("dissent-summary.csv を作り直しました")
