# ふでうさ かんじじてん 🐰✏️

小学生向けの かわいい 漢字じてん（GitHub Pages で動く静的Webアプリ）。
**1〜6年生の 1,026字（学年別漢字配当表）を収録。** 書き順アニメ・読み・ことば・例文・クイズ・書き取り採点つき。

設計書：[docs/DESIGN.md](docs/DESIGN.md)

## GitHub で公開する手順
1. GitHub で新しいリポジトリを作り、このフォルダの中身をすべて push（`main` ブランチ）
2. リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にする
3. push すると `.github/workflows/pages.yml` が動き、KanjiVG（書き順データ）を取得して公開
4. 公開URL：`https://<ユーザー名>.github.io/<リポジトリ名>/`

> Actions を使わず「Deploy from a branch」でも動きます（書き順データはCDNから読み込み）。
> その場合は事前にローカルで `python tools/fetch_kanjivg.py` を実行して `data/kanjivg/` もコミットすると安定します。

## ローカルで動かす
```bash
python tools/build_data.py      # データ生成
python tools/fetch_kanjivg.py   # 書き順SVGを取得（初回のみ・1,026ファイル）
python -m http.server 8000      # → http://localhost:8000
```
※ `index.html` を直接ダブルクリックすると、ブラウザの制限でデータが読めません。必ずサーバー経由で開いてください。

## 使いかた
タブレットを **横向き** にして使うのがおすすめです（縦向き・スマホでも使えます）。

## 漢字データを直す
1. `data/src/g{学年}.txt` を編集（1字1行。書式は docs/DESIGN.md 5.0）。にている漢字は `data/src/similar.txt`（1行1グループ：`未末|見分けかた`）
2. `python tools/build_data.py` → `data/kanji/*.json` を再生成（形式エラーはここで検出）
3. `python tools/verify_kanjidic.py` → KANJIDIC2・KanjiVG との照合レポート（要ネット）

## クレジット
- 書き順データ：[KanjiVG](https://kanjivg.tagaini.net/) © Ulrich Apel — CC BY-SA 3.0
- フォント：Klee One（Fontworks）, Zen Maru Gothic — SIL Open Font License 1.1
- データは監修前のサンプルです。公開前に学年別漢字配当表・常用漢字表と照合してください。
