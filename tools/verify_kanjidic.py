#!/usr/bin/env python3
"""漢字データを KANJIDIC2（EDRDG, CC BY-SA 4.0）と照合するレポートを出す。
  - 学年（教育漢字の学年）・総画数・音読み・訓読み（送りがな含む）
  - KanjiVG の画数（data/kanjivg がある場合）
使い方: python tools/verify_kanjidic.py [--strict]
  --strict を付けると不一致があれば終了コード1（CIで止めたい場合）
GitHub Actions では結果をジョブサマリーに出力する。
"""
import glob, gzip, json, os, re, sys, urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "tools", ".cache")
URL = "http://www.edrdg.org/kanjidic/kanjidic2.xml.gz"
kata = lambda s: "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)

def load_kanjidic():
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, "kanjidic2.xml.gz")
    if not os.path.exists(path):
        urllib.request.urlretrieve(URL, path)
    d = {}
    for ch in ET.parse(gzip.open(path)).getroot().iter("character"):
        lit = ch.findtext("literal")
        misc = ch.find("misc")
        grade = misc.findtext("grade")
        strokes = int(misc.findtext("stroke_count"))
        on = {r.text for r in ch.iter("reading") if r.get("r_type") == "ja_on"}
        kun = {r.text.replace("-", "") for r in ch.iter("reading") if r.get("r_type") == "ja_kun"}
        d[lit] = dict(grade=int(grade) if grade else None, strokes=strokes, on=on, kun=kun)
    return d

def main():
    kd = load_kanjidic()
    rows = []
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "kanji", "g*.json"))):
        for k in json.load(open(f, encoding="utf-8"))["kanji"]:
            c, x = k["kanji"], kd.get(k["kanji"])
            if not x:
                rows.append((c, "KANJIDICに無い", "")); continue
            if x["grade"] != k["grade"]:
                rows.append((c, "学年", f"データ {k['grade']} / KANJIDIC {x['grade']}"))
            if x["strokes"] != k["strokes"]:
                rows.append((c, "画数", f"データ {k['strokes']} / KANJIDIC {x['strokes']}"))
            for o in k["on"]:
                if o["r"] not in x["on"]:
                    rows.append((c, "音読み", f"{o['r']} がKANJIDICに無い"))
            for o in k["kun"]:
                key = o["r"] + ("." + o["okuri"] if o.get("okuri") else "")
                if key not in x["kun"]:
                    rows.append((c, "訓読み", f"{key} がKANJIDICに無い"))
            svg = os.path.join(ROOT, "data", "kanjivg", f"{ord(c):05x}.svg")
            if os.path.exists(svg):
                n = len(re.findall(r'id="kvg:[0-9a-f]+-s\d+"', open(svg, encoding="utf-8").read()))
                if n != k["strokes"]:
                    rows.append((c, "KanjiVG画数", f"データ {k['strokes']} / KanjiVG {n}"))
    md = ["## 漢字データ照合レポート（KANJIDIC2 / KanjiVG）", "",
          f"不一致・要確認: **{len(rows)}件**", "",
          "| 字 | 項目 | 内容 |", "|---|---|---|"] + [f"| {a} | {b} | {c} |" for a, b, c in rows]
    md.append("\n※ KANJIDICは常用外の読みも含み、送りがなの区切りが常用漢字表と異なる場合があります。最終判断は常用漢字表で。")
    text = "\n".join(md)
    print(text)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8").write(text + "\n")
    sys.exit(1 if rows and "--strict" in sys.argv else 0)

if __name__ == "__main__":
    main()
