#!/usr/bin/env python3
"""過去の市議選の CSV から src/data/council/elections.json を作る。"""
import csv, json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
E = ROOT / "research/2027-city-council/elections"
OVERVIEW = E.parent / "raw/council/overview/11.pdf"
rd = lambda f: list(csv.DictReader(open(E / f, newline="", encoding="utf-8-sig")))

# 1. 歴代の選挙（市議会「議会の概要 Ⅺ選挙」）。元号→西暦
BASE = {"S": 1925, "H": 1988, "R": 2018}
text = subprocess.run(["pdftotext", "-layout", str(OVERVIEW), "-"], capture_output=True, text=True, check=True).stdout
history = []
for m in re.finditer(r"(補欠|\d+)\s+([SHR])\s*(\d+)\.(\d+)\.(\d+)\s+※?(\d+)人\s+(\d+)人\s+([\d,]+)人\s+([\d.]+)%", text):
    no, era, y, mo, d, seats, cand, voters, rate = m.groups()
    history.append({
        "general": no != "補欠", "date": f"{BASE[era] + int(y)}-{int(mo):02d}-{int(d):02d}",
        "seats": int(seats), "candidates": int(cand), "voters": int(voters.replace(",", "")), "turnout": float(rate),
    })
history.sort(key=lambda h: h["date"])
gen = [h for h in history if h["general"]]
assert len(gen) == 22, len(gen)

# 2. 候補者ごとの結果
res = {}
for r in rd("past-results.csv"):
    res.setdefault(r["選挙"], []).append((r["順位"], r["氏名(開票結果の表記)"], r["党派"], r["得票数"], r["当落"], r["人物ID"], r["出典URL"]))
for r in rd("2023-general-election.csv"):
    pid = r["members_id"] or ("n02" if r["氏名(投票用紙・公報表記)"] == "はぎわら 一樹" else "")
    res.setdefault("2023", []).append((r["順位"], r["氏名(投票用紙・公報表記)"], r["党派"], r["得票数"], r["当落"], pid, r["出典URL"]))
for r in rd("2025-by-election.csv"):
    res.setdefault("2025", []).append((r["順位"], r["氏名(開票結果表記)"], "", r["得票数"], r["当落"], r["members_id"], r["出典URL(得票)"]))

elections = []
for y in sorted(res, reverse=True):
    h = next(h for h in history if h["date"].startswith(y))
    c = [{"rank": int(a), "name": n, "party": p, "votes": round(float(v), 3), "won": w == "当選", "person": pid} for a, n, p, v, w, pid, _ in res[y]]
    assert len(c) == h["candidates"], (y, len(c), h)
    assert sum(x["won"] for x in c) == h["seats"], y
    assert [x["votes"] for x in c] == sorted((x["votes"] for x in c), reverse=True), y
    ids = [x["person"] for x in c if x["person"]]
    assert len(ids) == len(set(ids)), y
    elections.append({"year": int(y), **h, "source": res[y][0][6], "results": c})

known = {x["id"] for f in ("members", "candidates") for x in json.load(open(ROOT / f"src/data/council/{f}.json"))}
assert {c["person"] for e in elections for c in e["results"] if c["person"]} <= known
with open(ROOT / "src/data/council/elections.json", "w", encoding="utf-8") as f:
    json.dump({"history": history, "elections": elections}, f, ensure_ascii=False, indent=1)
print("history", len(history), "elections", [(e["year"], len(e["results"]), sum(bool(c["person"]) for c in e["results"])) for e in elections])
