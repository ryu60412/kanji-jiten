#!/usr/bin/env python3
"""data/src/g{1-6}.txt（人が編集する元データ）→ data/kanji/g{1-6}.json を生成し、検証する。

元データの1行の書式（| 区切り・9項目）:
  漢字|画数|部首|部首名|音読み(、区切り)|訓読み(、区切り, 送りがなは - で区切る)|いみ|ことば(語:よみ を / 区切り, 特別な読みは末尾 *)|例文({漢字|よみ} でルビ)
  （ ）でくくった読み = 常用漢字表で「特別なもの・用法のごく狭いもの」
使い方: python tools/build_data.py        → 生成＋検証（エラーがあれば終了コード1）
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "src")
OUT = os.path.join(ROOT, "data", "kanji")
KANJI = re.compile(r"[\u3400-\u9fff々]")

# 手書きの「書きかたのポイント」（あるものだけ）
POINTS = {
    "一": ("よこに まっすぐ。おわりは しっかり「とめ」。", None),
    "二": ("上の よこ画は みじかく、下の よこ画は ながく。", None),
    "三": ("まんなかの よこ画が いちばん みじかく、下が いちばん ながい。", None),
    "山": ("2画目は「たて → よこ」と おれる 1画。", None),
    "川": ("左 → まんなか → 右 の じゅんに。3画目が いちばん ながい。", None),
    "日": ("2画目は「よこ → たて」と おれる 1画。", None),
    "月": ("1画目は 左はらい。2画目は「よこ → たて」で はねる。", None),
    "木": ("よこ → たて → 左はらい → 右はらい。", None),
    "花": ("くさかんむり（艹）は 3画で 書くよ。", None),
    "右": ("「右」は ノ（左はらい）から 書く。「左」は 一（よこ画）から。くらべて おぼえよう！", "左"),
    "左": ("「左」は 一（よこ画）から 書く。「右」は ノ から。くらべて おぼえよう！", "右"),
    "学": ("上の 3つの 点から 書きはじめるよ。", None),
    "必": ("書き順に ちゅうい！「心」とは ちがう じゅんばんで 書くよ。", None),
    "飛": ("書き順が むずかしい 字。アニメで よく たしかめよう。", None),
    "上": ("たて → 小さい よこ → 長い よこ。", "下"),
    "下": ("長い よこ → たて → てん。", "上"),
}

def reading(tok, kun=False):
    tok = tok.strip()
    sp = tok.startswith("（") and tok.endswith("）")
    tok = tok.strip("（）")
    o = {"r": tok}
    if kun and "-" in tok:
        r, ok = tok.split("-", 1)
        o = {"r": r, "okuri": ok}
    if sp:
        o["special"] = True
    return o

def main():
    official = {}
    for line in open(os.path.join(SRC, "official.txt"), encoding="utf-8"):
        g, chars = line.split()
        for c in chars:
            official[c] = int(g)
    errors, warns, total = [], [], 0
    seen = set()
    for g in range(1, 7):
        items = []
        for n, line in enumerate(open(os.path.join(SRC, f"g{g}.txt"), encoding="utf-8"), 1):
            line = line.rstrip("\n")
            if not line.strip():
                continue
            f = line.split("|")
            # 例文の {漢字|よみ} の | で分割が増えるので、先頭8項目＋残りを例文とする
            if len(f) < 9:
                errors.append(f"g{g}:{n} 項目数 {len(f)}"); continue
            k, strokes, rch, rname, on, kun, meaning, words, sentence = f[:8] + ["|".join(f[8:])]
            where = f"g{g}:{n} {k}"
            if official.get(k) != g:
                errors.append(f"{where} 学年別漢字配当表では {official.get(k)}年")
            if k in seen:
                errors.append(f"{where} 重複")
            seen.add(k)
            if not strokes.isdigit():
                errors.append(f"{where} 画数が数字でない")
            on_l = [reading(x) for x in on.split("、") if x]
            kun_l = [reading(x, True) for x in kun.split("、") if x]
            if not on_l and not kun_l:
                errors.append(f"{where} 読みがない")
            for o in on_l:
                if not re.fullmatch(r"[ァ-ヶー]+", o["r"]):
                    errors.append(f"{where} 音読みはカタカナ: {o['r']}")
            for o in kun_l:
                if not re.fullmatch(r"[ぁ-ゖー]+", o["r"] + o.get("okuri", "")):
                    errors.append(f"{where} 訓読みはひらがな: {o}")
            ws = []
            for w in words.split("/"):
                if ":" not in w:
                    errors.append(f"{where} ことば書式: {w}"); continue
                word, y = w.split(":", 1)
                sp = y.endswith("*")
                y = y.rstrip("*")
                if k not in word:
                    errors.append(f"{where} ことば「{word}」に {k} がない")
                o = {"w": word, "y": y}
                if sp:
                    o["special"] = True
                ws.append(o)
            # 例文：対象漢字を含むか／ルビの外に漢字がないか
            plain = re.sub(r"\{([^|}]+)\|([^}]+)\}", r"\1", sentence)
            if k not in plain:
                errors.append(f"{where} 例文に {k} がない")
            outside = KANJI.findall(re.sub(r"\{[^}]+\}", "", sentence))
            if outside:
                errors.append(f"{where} 例文のルビなし漢字: {''.join(outside)}")
            item = {
                "kanji": k, "grade": g, "strokes": int(strokes),
                "radical": {"char": rch, "name": rname},
                "on": on_l, "kun": kun_l,
                "meaning": [m for m in re.split(r"(?<=。)", meaning) if m],
                "words": ws, "sentences": [sentence],
            }
            if k in POINTS:
                item["points"], pair = POINTS[k]
                if pair: item["pair"] = pair
            items.append(item)
            total += 1
        want = sum(1 for v in official.values() if v == g)
        if len(items) != want:
            errors.append(f"g{g}: {len(items)}字（配当表は{want}字）")
        os.makedirs(OUT, exist_ok=True)
        with open(os.path.join(OUT, f"g{g}.json"), "w", encoding="utf-8") as fp:
            json.dump({"grade": g, "count": len(items),
                       "_note": "data/src から自動生成。直接編集しないでください。",
                       "kanji": items}, fp, ensure_ascii=False, separators=(",", ":"))
    # 似ている漢字グループ
    groups = []
    for n, line in enumerate(open(os.path.join(SRC, "similar.txt"), encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        chars, _, hint = line.partition("|")
        bad = [c for c in chars if c not in official]
        if bad:
            errors.append(f"similar:{n} 教育漢字でない字: {''.join(bad)}")
        if len(set(chars)) < 2:
            errors.append(f"similar:{n} 2字以上必要")
        groups.append({"chars": chars, "hint": hint.strip()})
    with open(os.path.join(OUT, "similar.json"), "w", encoding="utf-8") as fp:
        json.dump({"_note": "data/src/similar.txt から自動生成", "groups": groups}, fp, ensure_ascii=False, separators=(",", ":"))
    print(f"似ている漢字: {len(groups)}グループ")
    missing = set(official) - seen
    if missing:
        errors.append(f"未収録: {''.join(sorted(missing))}")
    print(f"生成: {total}字 / 配当表 {len(official)}字")
    for w in warns: print("WARN", w)
    for e in errors: print("ERROR", e)
    sys.exit(1 if errors else 0)

if __name__ == "__main__":
    main()
