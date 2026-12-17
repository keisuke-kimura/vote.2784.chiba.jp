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
def main():
    members = rows("members/members.csv")
    by_id = {m["id"]: m for m in members}

    # 2023 一般選挙 / 2025 補選
    el2023 = {r["members_id"]: r for r in rows("elections/2023-general-election.csv") if r["members_id"]}
    el2025 = {r["members_id"]: r for r in rows("elections/2025-by-election.csv") if r.get("members_id")}

    # 一般質問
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
    slugs = [b["slug"] for b in bills]
    assert len(slugs) == len(set(slugs)), "議案の slug が重複"

    # 政務活動費
    ex = defaultdict(list)
    for r in rows("council/activity-expenses/activity-expenses.csv"):
        mid = r["members_id"]
        if not mid or mid not in by_id or "4月分" in r["年度"]:
            continue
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

    status = {r["id"]: r for r in rows("members/status-2027.csv")}
    for om in out_members:
        st = status.get(om["id"], {})
        s27 = st.get("2027年の状況", "不明")
        if s27.startswith("要確認"):
            # 同一人物か・いつの表明かが確かめきれないものは、サイトでは「不明」として扱う
            om["status2027"] = {"status": "不明", "basis": "本人・政党による出馬／引退の表明を確認できていない", "source": None}
        else:
            om["status2027"] = {"status": s27, "basis": st.get("根拠", ""), "source": (st.get("出典URL") or "").split(" ; ")[0] or None}

    kaiha_counts = Counter(m["会派"] for m in members)
    meta = {
        "updatedAt": "2026-12-12",  # 現職の議会データの取得日（立候補予定者は candidates.json の checkedAt）
        "seats": 50,
        "current": len(members),
        "kaiha": [{"name": k, "count": v} for k, v in kaiha_counts.most_common()],
        "sessionsInTerm": 12,
    }

    # 2027年の立候補予定者（本人・政党の発表や報道で確認できた人だけ）。五十音順
    cand_path = RES / "candidates" / "candidates-2027.csv"
    candidates = []
    if cand_path.exists():
        # 「不明」「不明（…）」は空として扱う（調査メモには残すが、サイトには出さない）
        known = lambda s: "" if (s or "").strip().startswith("不明") else (s or "").strip()
        split = lambda s, sep: [x.strip() for x in (s or "").split(sep) if known(x)]
        for r in rows("candidates/candidates-2027.csv"):
            candidates.append({
                "name": re.sub(r"（.*?）$", "", r["氏名"].strip()),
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

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "candidates.json").write_text(json.dumps(candidates, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "members.json").write_text(json.dumps(out_members, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "vote-items.json").write_text(json.dumps(vote_items, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "bills.json").write_text(json.dumps(bills, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"candidates={len(candidates)} members={len(out_members)} vote_items={len(vote_items)} bills={len(bills)} photos={sum(1 for m in out_members if m['photo'])}")


if __name__ == "__main__":
    main()
