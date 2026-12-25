#!/usr/bin/env python3
"""議員・立候補予定者ごとの SNS 共有用の画像（1200×630）を public/og/<id>.png に作る。

  python3 scripts/build-og-images.py          全員分
  python3 scripts/build-og-images.py n07 m23  指定した人だけ

build-council-data.py のあとに実行する。候補者を足したとき、名前・会派・政党が変わったときに作り直す。
Google Chrome と、フォント（Noto Sans JP）を読み込むためのネット接続が必要。
公平になるよう、全員同じデザイン・同じ文字の大きさにしている。画像は SNS 側に残るので、現職の立候補の状況は書かない。
"""
import html
import json
import math
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src/data/council"
OUT = ROOT / "public/og"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

M = {x["id"]: x for x in json.loads((DATA / "members.json").read_text(encoding="utf-8"))}
# 現職の候補者は議員ページを使うので、画像も議員のもの1枚だけ
C = {x["id"]: x for x in json.loads((DATA / "candidates.json").read_text(encoding="utf-8")) if not x["memberId"]}
# 会派の色（src/data/council/colors.ts と同じ）
COL={'市民民主連合':'#0066be','公明党':'#5c10be','結':'#197a4b','清風会':'#9a7600','日本共産党':'#006f83','飛翔':'#507500','市政会':'#8b008b','無所属':'#7f7f7f'}
cnt=Counter(x['kaiha'] for x in M.values()); seq=[COL[k] for k,v in cnt.most_common() for _ in range(v)]+['#fff']
strip=''.join(f'<i style="background:{c}"></i>' for c in seq)
pts=[]
for r,n,d in((19.5,9,3.7),(11,6,3.5)):
    for i in range(n):
        a=math.pi-math.pi*i/(n-1); pts.append((a,24+r*math.cos(a),25-r*math.sin(a),d))
pts.sort(key=lambda p:-p[0])
mark='<svg width="92" viewBox="0 0 48 29">'+''.join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{d}" fill="{seq[int((i+.5)/15*50)]}"/>' for i,(a,x,y,d) in enumerate(pts))+'</svg>'
def page(pid):
    if pid in M:
        x=M[pid]; kana=x['profile']['kana'].split('／')[0]; tag='現職'; sub='船橋市議会議員'; aff='会派：'+x['kaiha']; line='議会での質問・賛否、掲げる政策、経歴を出典つきで'
    else:
        x=C[pid]; kana=x['kana']; tag=x['kind']; sub='船橋市議選 立候補予定者'; aff=x['party']; line='訴えている政策、経歴、本人の発信を出典つきで'
    e=html.escape
    return f'''<!doctype html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700&display=block" rel=stylesheet>
<style>*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#ffd23f;font-family:'Noto Sans JP';font-weight:700;color:#1a1a1a;position:relative;overflow:hidden}}
.s{{display:flex;height:12px}}.s i{{flex:1}}
.h{{position:absolute;left:72px;top:36px;display:flex;align-items:center;gap:18px;font-size:32px}}
.c{{position:absolute;left:60px;right:60px;top:116px;height:394px;background:#fff;border:4px solid #10265c;border-radius:28px;box-shadow:0 8px 0 #10265c;padding:30px 48px}}
.r{{display:flex;align-items:center;gap:18px;font-size:34px}}.t{{background:#ddf6f8;border-radius:99px;padding:4px 26px}}
.k{{margin-top:16px;font-size:30px;line-height:1.3;font-weight:500;color:#4d4d4d;letter-spacing:.06em}}.n1{{font-size:128px;line-height:1.1;letter-spacing:.02em;white-space:nowrap;margin-left:-4px}}
.a{{margin-top:10px;font-size:36px;line-height:1.3}}
.f{{position:absolute;left:0;right:0;bottom:0;height:88px;background:#10265c;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 72px;font-size:28px}}</style>
<div class=s>{strip}</div><div class=h>{mark}<span>船橋市議会議員選挙 2027</span></div>
<div class=c><div class=r><span class="t">{tag}</span>{sub}</div><div class=k>{e(kana)}</div><div class=n1>{e(x['name'])}</div><div class=a>{e(aff)}</div></div>
<div class=f><span>{line}</span><span>vote.2784.chiba.jp</span></div>'''


def render(pid):
    # Chrome がまれに固まるので、時間で打ち切って3回まで試す。できあがってから差し替える
    for _ in range(3):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            f, tmp = Path(d) / "p.html", Path(d) / "out.png"
            f.write_text(page(pid), encoding="utf-8")
            try:
                subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1200,630",
                                "--virtual-time-budget=8000", f"--user-data-dir={d}/prof", f"--screenshot={tmp}", f.as_uri()],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=20)
            except subprocess.TimeoutExpired:
                continue
            if tmp.exists():
                shutil.copyfile(tmp, OUT / f"{pid}.png")
                return
    raise SystemExit(f"{pid}: 画像を作れませんでした")


if __name__ == "__main__":
    ids = sys.argv[1:] or [*M, *C]
    unknown = [i for i in ids if i not in M and i not in C]
    if unknown:
        raise SystemExit(f"IDが見つかりません：{' '.join(unknown)}")
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(render, ids))
    print(f"{len(ids)}枚を {OUT.relative_to(ROOT)} に作りました")
