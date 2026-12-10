import { getKanji, neighbors, related, rubyHTML, escapeHTML } from '../data.js';
import { getStrokes, strokeSVG, animate } from '../strokes.js';
import { countView, load } from '../store.js';
import { talk, masu, relChip } from './common.js';
import { icon } from '../icons.js';

const LIMIT = 8;
const ago = t => {
  if (!t) return null;
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  return days <= 0 ? 'きょう' : days === 1 ? 'きのう' : `${days}日まえ`;
};
const cheer = (n, ch) => n === 1 ? `はじめまして、「${ch}」！ 書き順から 見てみよう`
  : n < 5 ? `「${ch}」は ${n}回目だね。にている かんじも くらべてみよう！`
  : n < 10 ? `${n}回目！ もう おぼえたかな？ かいて たしかめよう！`
  : `${n}回も 見たね！「${ch}」マスターだ！`;

export default async function detail(el, ch) {
  const k = await getKanji(ch);
  if (!k) { el.innerHTML = talk('mimika', 'その かんじは まだ のっていないよ。'); return; }
  const { n: views, lastBefore } = countView(k.kanji);
  const st = load();
  const [nb, rel] = await Promise.all([neighbors(k.kanji), related(k.kanji)]);
  const navBtn = (x, label) => x ? `<a class="btn ghost" href="#/kanji/${encodeURIComponent(x.kanji)}">${label}</a>` : '<span></span>';
  const on = k.on.map(o => `<span class="yomi-on ${o.special ? 'sp' : ''}">${o.r}</span>`).join('<span class="sep">・</span>');
  const kun = k.kun.map(o => `<span class="yomi-kun ${o.special ? 'sp' : ''}">${o.r}${o.okuri ? `<span class="okuri">${o.okuri}</span>` : ''}</span>`).join('<span class="sep">・</span>');

  // ---- 関連する漢字パネル ----
  const more = (n, q, label) => n > LIMIT ? `<a class="rel-more" href="#/dict/${encodeURIComponent(q)}">${label} ${n}字 ▶</a>` : '';
  const simHTML = rel.similar.length ? rel.similar.map(g => `
      ${g.hint ? `<p class="rel-hint">${icon('bulb')} ${escapeHTML(g.hint)}</p>` : ''}
      <div class="rel-row">${g.items.map(x => relChip(x, st)).join('')}</div>`).join('')
    : `<p class="rel-empty">にている かんじの とうろくは まだ ないよ。<br>おなじ 部首の なかまも 見てみてね。</p>`;
  const kunHTML = rel.sameKun.map(g => `
      <h3><span class="rel-reading">${escapeHTML(g.reading)}</span> と よむ かんじ</h3>
      <p class="rel-hint">${icon('bulb')} おなじ よみでも いみが ちがうよ。ことばで つかいわけよう。</p>
      <div class="rel-row">${g.items.slice(0, LIMIT).map(x => {
        const o = x.kun.find(y => y.r + (y.okuri || '') === g.key);
        return relChip(x, st, escapeHTML(x.kanji + (o.okuri || '')));
      }).join('')}${more(g.items.length, 'よみ:' + g.key, 'ぜんぶ')}</div>`).join('');
  const onHTML = rel.sameOn.map(g => `
      <h3><span class="rel-reading">${escapeHTML(g.reading)}</span> と よむ かんじ</h3>
      <div class="rel-row">${g.items.slice(0, LIMIT).map(x => relChip(x, st)).join('')}${more(g.items.length, 'よみ:' + g.key, 'ぜんぶ')}</div>`).join('');
  const yomiHTML = (kunHTML + onHTML) || '<p class="rel-empty">おなじ よみの かんじは ないよ。</p>';
  const radHTML = rel.sameRadical.length ? `
      <h3>部首「<span class="yomi-on" style="font-size:18px">${escapeHTML(k.radical.char)}</span>」（${escapeHTML(k.radical.name)}）</h3>
      <div class="rel-row">${rel.sameRadical.slice(0, LIMIT).map(x => relChip(x, st)).join('')}${more(rel.sameRadical.length, '部首:' + k.radical.char, 'ぜんぶ')}</div>`
    : '<p class="rel-empty">おなじ 部首の かんじは ないよ。</p>';
  const count = { sim: rel.similar.reduce((s, g) => s + g.items.length, 0), yomi: new Set([...rel.sameKun, ...rel.sameOn].flatMap(g => g.items)).size, rad: rel.sameRadical.length };
  const firstTab = count.sim ? 'sim' : count.yomi ? 'yomi' : 'rad';

  el.innerHTML = `
  <div class="detail-l">
    <!-- 左：見本と読み -->
    <div class="stack col-left">
      <nav class="pager" aria-label="まえ・つぎの かんじ">
        ${navBtn(nb.prev, `◀ ${nb.prev ? escapeHTML(nb.prev.kanji) : ''}`)}
        <span class="pos">${k.grade}年 ${nb.index}/${nb.total}</span>
        ${navBtn(nb.next, `${nb.next ? escapeHTML(nb.next.kanji) : ''} ▶`)}
      </nav>
      <section class="card">
        ${masu(k.kanji, 'big-masu')}
        <dl class="facts">
          <dt>音読み</dt><dd>${on || '―'}</dd>
          <dt>訓読み</dt><dd>${kun || '―'}</dd>
          <dt>画数</dt><dd><b>${k.strokes}</b> 画</dd>
          <dt>部首</dt><dd><span class="yomi-on" style="font-size:20px">${escapeHTML(k.radical.char)}</span>（${escapeHTML(k.radical.name)}）</dd>
          <dt>学年</dt><dd>${k.grade}年生</dd>
          <dt>いみ</dt><dd>${k.meaning.map(escapeHTML).join('<br>')}</dd>
        </dl>
        <p class="notice" style="margin-bottom:0">音読みは カタカナ、訓読みは ひらがな。（ ）は おくりがな。<span class="sp">うすい字</span>は とくべつな 読み。</p>
      </section>
    </div>

    <!-- まんなか：書き順・ことば -->
    <div class="stack col-center">
      <section class="card">
        <h2>書き順</h2>
        <div class="stroke-player">
          <div class="masu" id="anim"><div class="glyph" style="color:#eee;font-size:150px">${escapeHTML(k.kanji)}</div></div>
          <div>
            <p id="stroke-now" aria-live="polite" style="margin-top:0">「さいせい」で 1画ずつ うごくよ</p>
            <div class="btn-row" style="margin-bottom:12px">
              <button type="button" class="btn" id="play">${icon('play')}さいせい</button>
              <button type="button" class="btn ghost" id="slow">${icon('slow')}ゆっくり</button>
            </div>
            <div class="stroke-steps" id="steps"></div>
          </div>
        </div>
      </section>
      <section class="card">
        <h2>ことば</h2>
        <ul class="words">${k.words.map(w => `<li><ruby class="w">${escapeHTML(w.w)}<rt>${escapeHTML(w.y)}</rt></ruby>${w.special ? '<span class="tag">とくべつな読み</span>' : ''}</li>`).join('')}</ul>
        <h2 style="margin-top:12px">れいぶん</h2>
        ${k.sentences.map(s => `<p class="sentence">${rubyHTML(s)}</p>`).join('')}
      </section>
      <section class="card">
        <h2>ポイント</h2>
        <p class="point">${k.points ? escapeHTML(k.points) : `部首は「${escapeHTML(k.radical.char)}（${escapeHTML(k.radical.name)}）」。${k.strokes}画で 書くよ。書き順アニメで たしかめてから かいてみよう！`}</p>
        <a class="btn mint" href="#/write/${encodeURIComponent(k.kanji)}">${icon('pencil')}かいて さいてん</a>
      </section>
    </div>

    <!-- 右：見た回数と 関連する漢字 -->
    <aside class="stack col-right" aria-label="関連する かんじ">
      <section class="card">
        <div class="view-meter" aria-label="このページを見た回数 ${views}回">
          ${icon('eye')}
          <div class="vm-main"><div class="num">${views}<small>回</small></div><div class="lbl">このページを 見た かいすう</div></div>
          <div class="vm-last lbl">${lastBefore ? `まえに 見たのは<br><b>${ago(lastBefore)}</b>` : '<b>はじめて！</b>'}</div>
          <div class="view-dots" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < views ? 'on' : ''}"></i>`).join('')}<span class="lbl" style="margin-left:6px">${views >= 10 ? 'マスター！' : `あと ${10 - views}回で マスター`}</span></div>
        </div>
      </section>
      <section class="card">
        <h2>かんけいする かんじ</h2>
        <div class="rel-tabs" role="tablist">
          <button type="button" class="chip" role="tab" data-t="sim">${icon('twins')} にている <span class="n">${count.sim}</span></button>
          <button type="button" class="chip" role="tab" data-t="yomi">${icon('sound')} おなじ読み <span class="n">${count.yomi}</span></button>
          <button type="button" class="chip" role="tab" data-t="rad">${icon('family')} なかま <span class="n">${count.rad}</span></button>
        </div>
        <div class="rel-pane" data-p="sim" role="tabpanel">${simHTML}</div>
        <div class="rel-pane" data-p="yomi" role="tabpanel">${yomiHTML}</div>
        <div class="rel-pane" data-p="rad" role="tabpanel">${radHTML}</div>
        <p class="notice" style="margin:12px 0 0">タップすると その かんじに とぶよ。<span class="views">${icon('eye')}3</span> は 見た かいすう。</p>
      </section>
      ${talk('mimika', cheer(views, escapeHTML(k.kanji)), views >= 10 ? 'mimika-cheer' : 'mimika-wave')}
    </aside>
  </div>`;

  // タブ切りかえ
  const showTab = t => {
    el.querySelectorAll('.rel-tabs .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
    el.querySelectorAll('.rel-pane').forEach(p => { p.hidden = p.dataset.p !== t; });
  };
  el.querySelectorAll('.rel-tabs .chip').forEach(b => b.addEventListener('click', () => showTab(b.dataset.t)));
  showTab(firstTab);

  // 書き順
  const data = await getStrokes(k.kanji);
  const steps = el.querySelector('#steps');
  if (!data) { steps.innerHTML = '<p class="notice">書き順データを よみこめませんでした（オフライン？）。</p>'; return; }
  steps.innerHTML = data.paths.map((_, i) => `<div class="step"><div class="masu">${strokeSVG(data, { upto: i + 1, highlightLast: true, color: '#999', width: 5 })}</div>${i + 1}</div>`).join('');
  const anim = el.querySelector('#anim'), now = el.querySelector('#stroke-now');
  let stop = null;
  const play = speed => { stop && stop(); stop = animate(anim, data, { speed, onStroke: n => { now.textContent = `${n}画目 / ${data.paths.length}画`; } }); };
  el.querySelector('#play').addEventListener('click', () => play(1));
  el.querySelector('#slow').addEventListener('click', () => play(0.5));
  return () => stop && stop();
}
