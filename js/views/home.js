import { loadAll, GRADES, escapeHTML } from '../data.js';
import { load, topViewed, names } from '../store.js';
import { sceneSVG } from '../house/parts.js';
import { masu } from './common.js';
import { icon } from '../icons.js';

const houseIco = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/><path d="M16 4v3"/></svg>';

export default async function home(el) {
  const list = await loadAll();
  const st = load(), nm = names();
  const A = escapeHTML(nm.mimika), B = escapeHTML(nm.sumire);
  const d = new Date();
  const k = list[(d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % list.length];
  const seenN = Object.keys(st.views).length;
  const top = topViewed(5, st);
  const bars = GRADES.map(g => {
    const all = list.filter(x => x.grade === g), seen = all.filter(x => st.views[x.kanji]).length;
    return `<div class="grade-bar"><span>${g}年</span><span class="bar"><i style="width:${(seen / all.length * 100).toFixed(1)}%"></i></span><span class="v">${seen}/${all.length}</span></div>`;
  }).join('');
  el.innerHTML = `
  <div class="home-l">
    <div class="stack">
      <section class="card hero">
        <div><h1>きょうも いっしょに<br>かんじ 見つけよう♪</h1><p>${A} と ${B} が おうえんするよ</p></div>
        <img src="assets/chara/mimika-cheer.png" alt="${A}">
      </section>
      <section class="card">
        <h2>きょうの かんじ</h2>
        <div class="today">
          <a href="#/kanji/${encodeURIComponent(k.kanji)}" aria-label="${k.kanji} を ひらく">${masu(k.kanji)}</a>
          <div>
            <p><b>${k.grade}年生</b>・${k.strokes}画</p>
            <p>${k.meaning[0]}</p>
            <div class="btn-row"><a class="btn" href="#/kanji/${encodeURIComponent(k.kanji)}">くわしく 見る</a>
            <a class="btn sub" href="#/write/${encodeURIComponent(k.kanji)}">かいてみる</a></div>
          </div>
        </div>
      </section>
    </div>
    <nav class="menu-grid" aria-label="メニュー">
      <a class="menu-tile t1" href="#/dict">${icon('book')}<span class="t">じてんで さがす<small>学年・画数・よみ・部首</small></span></a>
      <a class="menu-tile t2" href="#/quiz">${icon('bulb')}<span class="t">クイズに ちょうせん<small>せいかいで コイン ゲット</small></span></a>
      <a class="menu-tile t3" href="#/write">${icon('pencil')}<span class="t">かいて さいてん<small>ふでモードで とめ・はね・はらい</small></span></a>
      <a class="menu-tile t4" href="#/house">${houseIco}<span class="t">おうちガチャ<small>${A}と ${B}の おうちを つくろう</small></span></a>
    </nav>
    <div class="stack">
      <a class="card home-house" href="#/house" aria-label="おうちへ">
        <h2>${A}と ${B}の おうち</h2>
        ${sceneSVG('out', st.house)}
        <p class="home-coins">コイン <span class="coin" aria-hidden="true">★</span><b>${st.coins}</b>　ガチャ・もようがえ ▶</p>
      </a>
      <section class="card">
        <h2>見た かんじ</h2>
        <p style="margin:0 0 10px"><b style="font-size:26px;color:var(--lav-d)">${seenN}</b> / ${list.length}字</p>
        <div class="grade-bars">${bars}</div>
      </section>
      <section class="card">
        <h2>よく見る かんじ</h2>
        ${top.length ? `<div class="rel-row">${top.map(t => `<a class="rel-chip" href="#/kanji/${encodeURIComponent(t.kanji)}">${masu(t.kanji)}<span class="cap">${t.n}回</span></a>`).join('')}</div>`
          : '<p class="rel-empty">まだ ないよ。じてんで かんじを ひらいてみてね。</p>'}
      </section>
    </div>
  </div>
  <p class="notice">1〜6年生の 1,026字（学年別漢字配当表）。※ データは監修前です。書き順データ：<a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> © Ulrich Apel（CC BY-SA 3.0）</p>`;
}
