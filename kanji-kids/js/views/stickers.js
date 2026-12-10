import { load, STICKERS, topViewed } from '../store.js';
import { loadAll } from '../data.js';
import { talk, masu } from './common.js';

export default async function stickers(el) {
  const s = load(), all = await loadAll();
  const seen = Object.keys(s.views).length;
  const total = Object.values(s.views).reduce((a, v) => a + v.n, 0);
  const top = topViewed(10, s);
  el.innerHTML = `
  <div class="sticker-l">
    <div class="stack">
      <section class="card"><h2>シールちょう（${s.stickers.length} / ${STICKERS.length}）</h2>
        <div class="sticker-book">${STICKERS.map(x => `<div class="sticker ${s.stickers.includes(x) ? 'got' : ''}" aria-label="${s.stickers.includes(x) ? 'ゲット' : 'まだ'}">${s.stickers.includes(x) ? x : '？'}</div>`).join('')}</div>
      </section>
      ${talk('mimika', 'クイズで 8もん いじょう せいかい や、かきとりで 90てん いじょう だと シールが もらえるよ')}
    </div>
    <div class="stack">
      <section class="card"><h2>きろく</h2>
        <p>見た かんじ：<b>${seen}</b> / ${all.length}字（ぜんぶで <b>${total}</b>回 見たよ）</p>
        <p>クイズ さいこう：<b>${s.quizBest}</b> / 10もん</p>
        <p>かきとり 90てん いじょう：<b>${Object.values(s.writeBest).filter(v => v >= 90).length}</b>字</p>
      </section>
      <section class="card"><h2>よく見る かんじ ランキング</h2>
        ${top.length ? `<ol class="rank-list">${top.map((t, i) => {
          const k = all.find(x => x.kanji === t.kanji);
          return `<li><a href="#/kanji/${encodeURIComponent(t.kanji)}"><span class="no">${i + 1}</span>${masu(t.kanji)}<span>${k ? k.grade + '年・' + k.meaning[0] : ''}</span><b>${t.n}回</b></a></li>`;
        }).join('')}</ol>` : '<p class="rel-empty">まだ ないよ。じてんで かんじを ひらいてみてね。</p>'}
      </section>
    </div>
  </div>`;
}
