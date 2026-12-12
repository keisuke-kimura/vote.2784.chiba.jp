#!/usr/bin/env python3
"""公開用プロフィール（public-profiles/）を調査メモ（profiles/）と突き合わせて機械チェックする。

- 本文の [n] がすべて出典にあるか
- 出典が調査メモと同じ（番号・URL）か
- 本文中の数字が調査メモにも出てくるか（新しい数字の混入検知）
- 調査過程の語・個人情報らしき文字列が残っていないか
- 必須の見出しがあるか

使い方: python3 scripts/check-public-profiles.py   （問題がなければ終了コード0）
"""
import csv
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MEM = ROOT / "research" / "2027-city-council" / "members"
REQUIRED = ["経歴", "掲げている政策・注力分野", "主な活動・実績", "報道・話題", "出典"]
BANNED = ["未確認", "整合", "確認できなかった", "確認できていない", "見つからなかった", "取得できなかった",
          "members.csv", "検索結果", "調査範囲", "今回の調査", "本文は確認"]
PRIVATE = re.compile(r"0\d{1,4}-\d{2,4}-\d{4}|〒\d{3}-\d{4}|[\w.+-]+@[\w-]+\.[\w.]+")
URL = re.compile(r"https?://[^\s）),、]+")


def split(text):
    body, _, src = text.partition("\n## 出典")
    return body, src


def sources(src):
    out = {}
    for line in src.splitlines():
        m = re.match(r"\s*(?:-\s*)?(?:\[(\d+)\]|(\d+)\.)\s*(.*)", line)
        if m:
            u = URL.search(m.group(3))
            out[int(m.group(1) or m.group(2))] = u.group(0) if u else None
    return out


def numbers(text):
    text = URL.sub("", text)
    text = re.sub(r"\[\d+\]", "", text)
    return set(re.findall(r"\d[\d,，.]*\d|\d", text))


def main():
    names = [r["氏名"] for r in csv.DictReader(open(MEM / "members.csv", encoding="utf-8"))]
    problems = []
    for name in names:
        pub_path = MEM / "public-profiles" / f"{name}.md"
        if not pub_path.exists():
            problems.append((name, "公開用プロフィールがない"))
            continue
        pub = pub_path.read_text(encoding="utf-8")
        memo = (MEM / "profiles" / f"{name}.md").read_text(encoding="utf-8")
        pbody, psrc = split(pub)
        _, msrc = split(memo)
        heads = re.findall(r"^## (.+)$", pub, re.M)
        for h in REQUIRED:
            if h not in heads:
                problems.append((name, f"見出し「{h}」がない"))
        ps, ms = sources(psrc), sources(msrc)
        if ps != ms:
            problems.append((name, f"出典が調査メモと一致しない（公開{len(ps)}件/メモ{len(ms)}件）"))
        for n in sorted({int(x) for x in re.findall(r"\[(\d+)\]", pbody)} - set(ps)):
            problems.append((name, f"本文の[{n}]が出典にない"))
        new_nums = numbers(pbody) - numbers(memo)
        if new_nums:
            problems.append((name, f"調査メモにない数字: {sorted(new_nums)}"))
        for w in BANNED:
            if w in pbody:
                problems.append((name, f"調査過程の語「{w}」が残っている"))
        if PRIVATE.search(pbody):
            problems.append((name, f"個人情報らしき文字列: {PRIVATE.search(pbody).group(0)}"))
        # 出典のない本文行
        sec = None
        for line in pbody.splitlines():
            if line.startswith("## "):
                sec = line[3:].strip()
            elif line.strip().startswith("-") and sec in REQUIRED and not re.search(r"\[\d+\]", line):
                problems.append((name, f"出典番号のない行（{sec}）: {line.strip()[:40]}"))

    for name, msg in problems:
        print(f"{name}: {msg}")
    print(f"checked {len(names)} / problems {len(problems)}")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
