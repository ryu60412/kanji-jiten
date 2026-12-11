import { loadAll, getKanji, escapeHTML } from '../data.js';
import { getStrokes, strokeSVG, VB } from '../strokes.js';
import { score } from '../scorer.js';
import { BrushStroke, ENDING_LABEL, INK } from '../brush.js';
import { update, load, writeReward } from '../store.js';
import { talk, masu, viewsBadge } from './common.js';

const PREF = 'fudeusa-write-mode';
const ICON = {
  pencil: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>',
  brush: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 3l-9 9"/><path d="M11 12c-3 0-5 2-5 5 0 1.5-1 2.5-3 3 4 1 9 0 10-4 .4-1.5-.4-3-2-4z"/></svg>',
};

export default async function write(el, ch) {
  const all = await loadAll();
  const k = (ch && await getKanji(ch)) || all[0];
  const st = load();
  let mode = localStorage.getItem(PREF) || 'brush';
  el.innerHTML = `
  <div class="write-l">
    <section class="card write-top" style="padding:10px 16px">
      <div class="filters" style="margin:0;align-items:center">
        <label class="select-wrap">学年
          <select id="wg">${[1, 2, 3, 4, 5, 6].map(g => `<option value="${g}" ${g === k.grade ? 'selected' : ''}>${g}年</option>`).join('')}</select></label>
        <label class="select-wrap">かんじ
          <select id="wk" style="font-family:var(--font-kanji);font-size:20px"></select></label>
        <button type="button" class="btn sub" id="rand" style="min-height:44px;padding:6px 16px">おまかせ</button>
        <div class="mode-switch" role="group" aria-label="かく どうぐ">
          <button type="button" class="chip" data-mode="pencil">${ICON.pencil}えんぴつ</button>
          <button type="button" class="chip" data-mode="brush">${ICON.brush}ふで</button>
        </div>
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
      <div id="ending-guide"></div>
      <div id="result" aria-live="polite"></div>
    </section>
  </div>`;

  const wg = el.querySelector('#wg'), wk = el.querySelector('#wk');
  const fillKanji = g => { wk.innerHTML = all.filter(x => x.grade === g).map(x => `<option ${x.kanji === k.kanji ? 'selected' : ''}>${x.kanji}</option>`).join(''); };
  fillKanji(k.grade);
  const go = c => { location.hash = '#/write/' + encodeURIComponent(c); };
  wg.addEventListener('change', () => { fillKanji(+wg.value); go(wk.value); });
  wk.addEventListener('change', () => go(wk.value));
  el.querySelector('#rand').addEventListener('click', () => { const g = all.filter(x => x.grade === +wg.value); go(g[Math.floor(Math.random() * g.length)].kanji); });

  const data = await getStrokes(k.kanji);
  const pad = el.querySelector('#pad'), cv = pad.querySelector('canvas'), ctx = cv.getContext('2d');
  // 画面の 大きさ × 画素密度 に あわせて きめこまかく（最大 1200px）
  const sizeCanvas = () => { const r = cv.getBoundingClientRect(); const n = Math.round(Math.min(1200, Math.max(600, r.width * (devicePixelRatio || 1)))); if (cv.width !== n) { cv.width = cv.height = n; } };
  sizeCanvas();
  const trace = el.querySelector('#trace'), result = el.querySelector('#result'), guide = el.querySelector('#ending-guide');
  if (data) trace.innerHTML = strokeSVG(data, { color: '#e7e7e7', width: 6 });
  else trace.innerHTML = `<div class="glyph" style="font-size:300px">${escapeHTML(k.kanji)}</div>`;
  trace.style.cssText = 'position:absolute;inset:0';

  const idle = () => {
    result.innerHTML = talk('mimika', mode === 'brush'
      ? 'ふでモードだよ！ さいごを ゆっくり とめると「とめ」、スッと ぬくと「はね」「はらい」に なるよ'
      : 'かけたら「さいてん！」を おしてね', 'mimika-think');
  };
  const drawGuide = () => {
    guide.innerHTML = mode === 'brush' && data ? `<div class="ending-guide"><b>おわりかた</b>${data.endings.map((e, i) => `<span class="eg eg-${e}">${i + 1}<small>${ENDING_LABEL[e]}</small></span>`).join('')}</div>` : '';
  };

  const strokes = []; let cur = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
  const redraw = (colors = []) => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    strokes.forEach((s, i) => {
      if (s.brush) { s.brush.draw(ctx, colors[i] || INK); return; }
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = cv.width * .037; ctx.strokeStyle = colors[i] || '#333';
      ctx.beginPath(); s.pts.forEach((p, j) => j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      if (s.pts.length === 1) ctx.lineTo(s.pts[0].x + .1, s.pts[0].y);
      ctx.stroke();
    });
  };
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; redraw(); }); };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const [x, y] = pos(e);
    cur = { mode, pts: [{ x, y, t: e.timeStamp }] };
    if (mode === 'brush') { cur.brush = new BrushStroke(cv.width * .062, cv.width); cur.brush.push(x, y, e.timeStamp, e.pressure, e.pointerType); }
    strokes.push(cur); schedule();
  });
  cv.addEventListener('pointermove', e => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      const [x, y] = pos(ev);
      cur.pts.push({ x, y, t: ev.timeStamp });
      if (cur.brush) cur.brush.push(x, y, ev.timeStamp, ev.pressure, ev.pointerType);
    }
    schedule();
  });
  const end = e => { if (!cur) return; if (cur.brush) cur.brush.finish(e.timeStamp); cur = null; schedule(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  el.querySelector('#undo').addEventListener('click', () => { strokes.pop(); redraw(); });
  el.querySelector('#clear').addEventListener('click', () => { strokes.length = 0; redraw(); idle(); });
  el.querySelector('#tr').addEventListener('change', e => { trace.hidden = !e.target.checked; });

  const setMode = m => {
    mode = m; localStorage.setItem(PREF, m);
    el.querySelectorAll('.mode-switch .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
    pad.classList.toggle('washi', m === 'brush');
    drawGuide(); idle();
  };
  el.querySelectorAll('.mode-switch .chip').forEach(b => b.addEventListener('click', () => { if (b.dataset.mode !== mode) { strokes.length = 0; redraw(); } setMode(b.dataset.mode); }));
  setMode(mode);

  el.querySelector('#judge').addEventListener('click', () => {
    if (!data) { result.innerHTML = '<p class="notice">書き順データが ないため さいてん できません。</p>'; return; }
    const toModel = p => [p.x / cv.width * VB, p.y / cv.height * VB];
    const r = score(strokes.map(s => s.pts.map(toModel)), data.points);
    const isBrush = strokes.length > 0 && strokes.every(s => s.brush);
    let endRows = '';
    if (isBrush && r.strokes.length) {
      let miss = 0;
      const rows = r.strokes.map(s => {
        const want = data.endings[s.index], got = strokes[s.index].brush.end || 'tome', ok = got === want;
        if (!ok && !s.wrongOrder) { miss++; r.feedback.push({ t: `${s.index + 1}画目の おわりは「${ENDING_LABEL[want]}」だよ（いまは ${ENDING_LABEL[got]}）`, c: 'warn' }); }
        return `<span class="eg ${ok ? 'eg-ok' : 'eg-ng'}">${s.index + 1}<small>${ENDING_LABEL[got]}${ok ? ' ○' : ''}</small></span>`;
      });
      r.total = Math.max(0, r.total - Math.min(12, miss * 3));
      if (!miss && r.total >= 75) r.feedback.unshift({ t: 'とめ・はね・はらいも ばっちり！', c: 'ok' });
      endRows = `<div class="ending-guide"><b>あなたの おわりかた</b>${rows.join('')}</div>`;
      r.rank = r.total >= 90 ? 'はなまる' : r.total >= 75 ? 'よくできました' : r.total >= 55 ? 'もうすこし' : 'がんばろう';
    }
    redraw(r.strokes.map(s => s.wrongOrder ? '#e65a6e' : s.reversed || s.shape < 70 ? '#e08a1e' : isBrush ? INK : '#3cb98a'));
    const traced = !trace.hidden;
    update(s => { s.writeBest[k.kanji] = Math.max(s.writeBest[k.kanji] || 0, r.total); });
    const coins = writeReward(k.kanji, r.total, { brush: isBrush, traced });
    result.innerHTML = `
      <div class="score-big">${r.total}<small style="font-size:20px">てん</small></div>
      <p style="text-align:center"><span class="stamp ${r.rank === 'はなまる' ? 'hanamaru' : ''}">${r.rank}</span></p>
      ${endRows}
      <ul class="feedback">${r.feedback.map(f => `<li class="${f.c}">${escapeHTML(f.t)}</li>`).join('')}</ul>
      ${coins ? `<p class="coin-get">コイン <b>+${coins}</b> ゲット！ <a href="#/house">ガチャへ ▶</a></p>` : traced ? '<p class="notice">なぞりモードの ときは コインは もらえないよ</p>' : r.total >= 80 ? '<p class="notice">この字の コインは きょうは もう もらったよ。ほかの 字にも ちょうせん！</p>' : '<p class="notice">80てん いじょうで コインが もらえるよ</p>'}
      <p class="notice">${isBrush ? 'くろ＝いいね／オレンジ＝おしい／あか＝書き順ちがい。おわりかたは めやすだよ。' : 'みどり＝いいね／オレンジ＝おしい／あか＝書き順ちがい'}</p>`;
  });
}
