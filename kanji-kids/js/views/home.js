import { loadAll, GRADES } from '../data.js';
import { load, topViewed } from '../store.js';
import { talk, masu } from './common.js';
import { icon } from '../icons.js';

export default async function home(el) {
  const list = await loadAll();
  const st = load();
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
        <div><h1>きょうも いっしょに<br>かんじ 見つけよう♪</h1><p>みみか と すみれ が おうえんするよ</p></div>
        <img src="assets/chara/mimika-cheer.png" alt="みみか">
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
      <a class="menu-tile t2" href="#/quiz">${icon('bulb')}<span class="t">クイズに ちょうせん<small>よみ・画数・書き順・部首</small></span></a>
      <a class="menu-tile t3" href="#/write">${icon('pencil')}<span class="t">かいて さいてん<small>書き順と かたちを チェック</small></span></a>
      <a class="menu-tile t4" href="#/stickers">${icon('ribbon')}<span class="t">シールちょう<small>あつめた ごほうび・きろく</small></span></a>
    </nav>
    <div class="stack">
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
      ${talk('mimika', 'にている かんじや おなじ よみの かんじも しらべられるよ！')}
    </div>
  </div>
  <p class="notice">1〜6年生の 1,026字（学年別漢字配当表）。※ データは監修前です。書き順データ：<a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> © Ulrich Apel（CC BY-SA 3.0）</p>`;
}
