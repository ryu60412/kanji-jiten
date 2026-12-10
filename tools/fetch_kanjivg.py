#!/usr/bin/env python3
"""data/kanji/g*.json に載っている漢字の KanjiVG SVG を data/kanjivg/ に取得する。
使い方:  python tools/fetch_kanjivg.py
KanjiVG (c) Ulrich Apel, CC BY-SA 3.0  https://kanjivg.tagaini.net/
"""
import glob, json, os, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "kanjivg")
BASE = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/{}.svg"
os.makedirs(OUT, exist_ok=True)

chars = []
for f in sorted(glob.glob(os.path.join(ROOT, "data", "kanji", "g*.json"))):
    chars += [k["kanji"] for k in json.load(open(f, encoding="utf-8"))["kanji"]]

mismatch = []
for ch in chars:
    hx = f"{ord(ch):05x}"
    path = os.path.join(OUT, hx + ".svg")
    if not os.path.exists(path):
        for i in range(3):
            try:
                with urllib.request.urlopen(BASE.format(hx), timeout=30) as r:
                    open(path, "wb").write(r.read())
                break
            except Exception as e:
                print("retry", ch, e); time.sleep(2)
        time.sleep(0.05)

# 画数チェック（JSONの strokes と KanjiVG のパス数を照合）
import re
for f in sorted(glob.glob(os.path.join(ROOT, "data", "kanji", "g*.json"))):
    for k in json.load(open(f, encoding="utf-8"))["kanji"]:
        p = os.path.join(OUT, f"{ord(k['kanji']):05x}.svg")
        if not os.path.exists(p):
            mismatch.append((k["kanji"], k["strokes"], "取得失敗")); continue
        svg = open(p, encoding="utf-8").read()
        n = len(re.findall(r'id="kvg:[0-9a-f]+-s\d+"', svg))
        if n != k["strokes"]:
            mismatch.append((k["kanji"], k["strokes"], n))
print(f"取得: {len(chars)}字 / 画数不一致:", mismatch or "なし")
