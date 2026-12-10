import { loadAll, kunText, fullKun } from '../data.js';
import { load, viewCount } from '../store.js';
import { masu, viewsBadge } from './common.js';

const kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const PAGE = 120;

export default async function dict(el, initialQ = '') {
  const list = await loadAll();
  const st = load();
  const s = { grade: 0, strokes: 0, sort: 'grade', seen: 'all', q: initialQ, shown: PAGE };
  const maxStroke = Math.max(...list.map(k => k.strokes));
  const esc = initialQ.replace(/"/g, '&quot;');
  el.innerHTML = `
  <div class="dict-l">
    <aside class="dict-side">
      <section class="card">
        <h2>じてんで さがす</h2>
        <input class="search" type="search" value="${esc}" placeholder="かんじ・よみ・部首（れい：やま、さんずい）" aria-label="さがす">
        <p style="font-weight:700;font-size:14px;margin:4px 0 6px">学年</p>
        <div class="filters" role="group" aria-label="学年">
          ${[0, 1, 2, 3, 4, 5, 6].map(g => `<button type="button" class="chip" data-g="${g}" aria-pressed="${g === 0}">${g ? g + '年' : 'ぜんぶ'}</button>`).join('')}
        </div>
        <div style="display:grid;gap:10px">
          <label class="select-wrap">画数
            <select id="strokes"><option value="0">ぜんぶ</option>${Array.from({ length: maxStroke }, (_, i) => `<option value="${i + 1}">${i + 1}画</option>`).join('')}</select></label>
          <label class="select-wrap">見た？
            <select id="seen"><option value="all">ぜんぶ</option><option value="no">まだ 見てない</option><option value="yes">見たことある</option></select></label>
          <label class="select-wrap">ならべかた
            <select id="sort"><option value="grade">学年じゅん</option><option value="strokes">画数じゅん</option><option value="radical">部首じゅん</option><option value="yomi">よみじゅん</option><option value="views">よく見たじゅん</option></select></label>
        </div>
      </section>
    </aside>
    <section class="card">
      <p class="hit-count" aria-live="polite"></p>
      <div class="kanji-grid"></div>
      <div style="text-align:center;margin-top:14px"><button type="button" class="btn ghost" id="more" hidden>もっと 見る</button></div>
    </section>
  </div>`;
  const grid = el.querySelector('.kanji-grid'), count = el.querySelector('.hit-count'), more = el.querySelector('#more');
  const firstYomi = k => kata((k.on[0] || k.kun[0] || { r: '' }).r);

  function match(k, q) {
    if (!q) return true;
    if (q.startsWith('部首:')) return k.radical.char === q.slice(3);                       // なかまの字
    if (q.startsWith('よみ:')) { const r = q.slice(3);                                    // おなじ読み（完全一致）
      return k.on.some(o => o.r === r) || k.kun.some(o => fullKun(o) === r); }
    return k.kanji === q || k.radical.char === q || k.radical.name.includes(q) || k.meaning.some(m => q.length > 1 && m.includes(q)) ||
      k.on.some(o => o.r.startsWith(kata(q))) || k.kun.some(o => kunText(o).replace(/[（）]/g, '').startsWith(q)) ||
      k.words.some(w => w.w.includes(q) || (q.length > 1 && w.y.startsWith(q)));
  }
  function filtered() {
    const q = s.q.trim();
    const hit = list.filter(k => (!s.grade || k.grade === s.grade) && (!s.strokes || k.strokes === s.strokes) &&
      (s.seen === 'all' || (s.seen === 'yes') === !!st.views[k.kanji]) && match(k, q));
    const cmp = {
      grade: (a, b) => a.grade - b.grade,
      strokes: (a, b) => a.strokes - b.strokes || a.grade - b.grade,
      radical: (a, b) => a.radical.name.localeCompare(b.radical.name, 'ja') || a.strokes - b.strokes,
      yomi: (a, b) => firstYomi(a).localeCompare(firstYomi(b), 'ja'),
      views: (a, b) => viewCount(b.kanji, st) - viewCount(a.kanji, st) || a.grade - b.grade,
    }[s.sort];
    return hit.slice().sort(cmp);
  }
  function draw() {
    const hit = filtered();
    const q = s.q.trim();
    const label = q.startsWith('部首:') ? `部首「${q.slice(3)}」の なかま：` : q.startsWith('よみ:') ? `「${q.slice(3)}」と よむ かんじ：` : '';
    count.textContent = `${label}${hit.length}字 みつかったよ`;
    grid.innerHTML = hit.length ? hit.slice(0, s.shown).map(k => `
      <a class="kanji-cell ${st.views[k.kanji] ? 'done' : ''}" href="#/kanji/${encodeURIComponent(k.kanji)}">
        ${masu(k.kanji)}<div class="meta">${k.grade}年・${k.strokes}画 ${viewsBadge(k.kanji, st)}</div></a>`).join('')
      : '<p>みつからなかったよ。ちがう ことばで さがしてみてね。</p>';
    more.hidden = hit.length <= s.shown;
  }
  const reset = () => { s.shown = PAGE; draw(); };
  el.querySelector('.search').addEventListener('input', e => { s.q = e.target.value; reset(); });
  for (const id of ['strokes', 'seen', 'sort']) el.querySelector('#' + id).addEventListener('change', e => { s[id] = id === 'strokes' ? +e.target.value : e.target.value; reset(); });
  more.addEventListener('click', () => { s.shown += PAGE; draw(); });
  el.querySelectorAll('.chip[data-g]').forEach(b => b.addEventListener('click', () => {
    s.grade = +b.dataset.g;
    el.querySelectorAll('.chip[data-g]').forEach(x => x.setAttribute('aria-pressed', x === b));
    reset();
  }));
  draw();
}
