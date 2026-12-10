import { loadAll, getKanji, escapeHTML } from '../data.js';
import { getStrokes, strokeSVG, VB } from '../strokes.js';
import { score } from '../scorer.js';
import { update, giveSticker, load } from '../store.js';
import { talk, masu, viewsBadge } from './common.js';

export default async function write(el, ch) {
  const all = await loadAll();
  const k = (ch && await getKanji(ch)) || all[0];
  const st = load();
  el.innerHTML = `
  <div class="write-l">
    <section class="card write-top" style="padding:10px 16px">
      <div class="filters" style="margin:0;align-items:center">
        <label class="select-wrap">学年
          <select id="wg">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === k.grade ? 'selected' : ''}>${g}年</option>`).join('')}</select>
        </label>
        <label class="select-wrap">かんじ
          <select id="wk" style="font-family:var(--font-kanji);font-size:20px"></select>
        </label>
        <button type="button" class="btn sub" id="rand" style="min-height:44px;padding:6px 16px">おまかせ</button>
        <span style="margin-left:auto;font-weight:700;font-size:14px">マスの なかに ゆびや ペンで かいてね。書き順も みてるよ！</span>
      </div>
    </section>
    <div class="masu pad" id="pad">
      <div class="trace" id="trace" hidden></div>
      <canvas width="600" height="600" aria-label="かくところ"></canvas>
    </div>
    <div class="write-tools">
      <button type="button" class="btn" id="judge" style="min-height:64px;font-size:19px"><span data-icon="flower"></span>さいてん！</button>
      <button type="button" class="btn ghost" id="undo"><span data-icon="undo"></span>1画もどす</button>
      <button type="button" class="btn ghost" id="clear"><span data-icon="erase"></span>ぜんぶけす</button>
      <label class="chip" style="display:flex;align-items:center;gap:6px;justify-content:center"><input type="checkbox" id="tr"> なぞり</label>
    </div>
    <section class="card">
      <div class="model-row">
        ${masu(k.kanji)}
        <div><b>おてほん</b>・${k.strokes}画<br>
          <a href="#/kanji/${encodeURIComponent(k.kanji)}" class="radical-link" style="margin:0">じてんで 見る</a> ${viewsBadge(k.kanji, st)}</div>
      </div>
      <div id="result" aria-live="polite">${talk('mimika', 'かけたら「さいてん！」を おしてね', 'mimika-think')}</div>
    </section>
  </div>`;
  const wg = el.querySelector('#wg'), wk = el.querySelector('#wk');
  const fillKanji = g => { wk.innerHTML = all.filter(x => x.grade === g).map(x => `<option ${x.kanji === k.kanji ? 'selected' : ''}>${x.kanji}</option>`).join(''); };
  fillKanji(k.grade);
  const go = ch => { location.hash = '#/write/' + encodeURIComponent(ch); };
  wg.addEventListener('change', () => { fillKanji(+wg.value); go(wk.value); });
  wk.addEventListener('change', () => go(wk.value));
  el.querySelector('#rand').addEventListener('click', () => { const g = all.filter(x => x.grade === +wg.value); go(g[Math.floor(Math.random() * g.length)].kanji); });

  const data = await getStrokes(k.kanji);
  const pad = el.querySelector('#pad'), cv = pad.querySelector('canvas'), ctx = cv.getContext('2d');
  const trace = el.querySelector('#trace');
  if (data) trace.innerHTML = strokeSVG(data, { color: '#e7e7e7', width: 6 });
  else trace.innerHTML = `<div class="glyph" style="font-size:300px">${escapeHTML(k.kanji)}</div>`;
  trace.style.cssText = 'position:absolute;inset:0';

  const strokes = []; let cur = null;
  const toModel = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VB, (e.clientY - r.top) / r.height * VB]; };
  const redraw = (colors = []) => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 22;
    strokes.forEach((s, i) => {
      ctx.strokeStyle = colors[i] || '#333';
      ctx.beginPath(); s.forEach(([x, y], j) => { const X = x / VB * cv.width, Y = y / VB * cv.height; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      if (s.length === 1) ctx.lineTo(s[0][0] / VB * cv.width + .1, s[0][1] / VB * cv.height);
      ctx.stroke();
    });
  };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); cur = [toModel(e)]; strokes.push(cur); redraw(); });
  cv.addEventListener('pointermove', e => { if (!cur) return; cur.push(toModel(e)); redraw(); });
  const end = () => { cur = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  el.querySelector('#undo').addEventListener('click', () => { strokes.pop(); redraw(); });
  el.querySelector('#clear').addEventListener('click', () => { strokes.length = 0; redraw(); el.querySelector('#result').innerHTML = ''; });
  el.querySelector('#tr').addEventListener('change', e => { trace.hidden = !e.target.checked; });

  el.querySelector('#judge').addEventListener('click', () => {
    const out = el.querySelector('#result');
    if (!data) { out.innerHTML = '<p class="notice">書き順データが ないため さいてん できません。</p>'; return; }
    const r = score(strokes, data.points);
    redraw(r.strokes.map(s => s.wrongOrder ? '#e65a6e' : s.reversed ? '#f2a33a' : s.shape >= 70 ? '#3cb98a' : '#f2a33a'));
    const traced = !trace.hidden;
    let sticker = null;
    update(s => { s.writeBest[k.kanji] = Math.max(s.writeBest[k.kanji] || 0, r.total); });
    if (r.total >= 90 && !traced) sticker = giveSticker();
    out.innerHTML = `
      <div class="score-big">${r.total}<small style="font-size:20px">てん</small></div>
      <p style="text-align:center"><span class="stamp ${r.rank === 'はなまる' ? 'hanamaru' : ''}">${r.rank}</span></p>
      <ul class="feedback">${r.feedback.map(f => `<li class="${f.c}">${escapeHTML(f.t)}</li>`).join('')}</ul>
      ${traced ? '<p class="notice">なぞりモードの ときは シールは もらえないよ</p>' : ''}
      ${sticker ? `<p>シール ゲット！ <span style="font-size:36px">${sticker}</span></p>` : ''}
      <p class="notice">みどり＝いいね／オレンジ＝おしい／あか＝書き順ちがい</p>`;
  });
}
