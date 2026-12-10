// みみかと すみれの おうち：ガチャ と もようがえ
import { SLOTS, ITEMS, itemById, sceneSVG, thumbSVG, RARITY } from '../house/parts.js';
import { load, pull, equip, GACHA_COST, RATES } from '../store.js';
import { talk } from './common.js';
import { escapeHTML } from '../data.js';

const AREA_N = { out: 'そと', in: 'なか' };
const coinIco = '<span class="coin" aria-hidden="true">★</span>';
const MACHINE = colors => `<svg class="machine" viewBox="0 0 220 260" aria-hidden="true">
  <rect x="40" y="150" width="140" height="100" rx="18" fill="#ff9ec0" stroke="#e8638e" stroke-width="5"/>
  <circle cx="110" cy="92" r="78" fill="#eef8ff" stroke="#e8638e" stroke-width="5"/>
  ${[[80, 120, 0], [120, 128, 1], [150, 105, 2], [95, 85, 3], [135, 70, 4], [70, 70, 5], [108, 50, 1], [150, 140, 3], [62, 104, 2]].map(([x, y, i]) => `<g><circle cx="${x}" cy="${y}" r="17" fill="${colors[i]}"/><path d="M${x - 17} ${y} A17 17 0 0 0 ${x + 17} ${y}Z" fill="#fff" opacity=".85"/></g>`).join('')}
  <path d="M56 50 q20 -26 52 -30" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
  <rect x="88" y="208" width="44" height="34" rx="8" fill="#e8638e"/>
  <g class="handle"><circle cx="110" cy="182" r="20" fill="#fff" stroke="#e8638e" stroke-width="5"/><rect x="104" y="166" width="12" height="32" rx="6" fill="#e8638e"/></g>
  <circle class="drop" cx="110" cy="226" r="14" fill="#ffe591" stroke="#d9ac3c" stroke-width="3" opacity="0"/>
</svg>`;

export default async function house(el) {
  let area = 'out', mode = 'gacha', slot = 'roof', gArea = 'out';
  const render = () => {
    const s = load();
    const owned = ITEMS.filter(i => s.owned[i.id]).length;
    el.innerHTML = `
    <div class="house-l">
      <section class="card house-scene">
        <div class="scene-head">
          <h2 style="margin:0">みみかと すみれの おうち</h2>
          <div class="seg" role="tablist" aria-label="ばしょ">
            ${['out', 'in'].map(a => `<button type="button" class="chip" data-area="${a}" aria-pressed="${a === area}">${AREA_N[a]}</button>`).join('')}
          </div>
        </div>
        <div class="scene-box">${sceneSVG(area, s.house)}</div>
        <p class="notice" style="margin:8px 0 0">ずかん：<b>${owned}</b> / ${ITEMS.length}しゅるい ／ もっている コイン：${coinIco}<b>${s.coins}</b></p>
      </section>
      <section class="card house-panel">
        <div class="seg big" role="tablist" aria-label="モード">
          <button type="button" class="chip" data-mode="gacha" aria-pressed="${mode === 'gacha'}">ガチャ</button>
          <button type="button" class="chip" data-mode="deco" aria-pressed="${mode === 'deco'}">もようがえ</button>
        </div>
        <div class="panel-body">${mode === 'gacha' ? gachaHTML(s) : decoHTML(s)}</div>
      </section>
    </div>
    <div class="gacha-overlay" hidden></div>`;
    bind();
  };

  const gachaHTML = s => `
    <div class="seg" role="group" aria-label="ガチャの しゅるい" style="margin:10px 0">
      ${['out', 'in'].map(a => `<button type="button" class="chip" data-garea="${a}" aria-pressed="${a === gArea}">${a === 'out' ? 'そとの ガチャ' : 'なかの ガチャ'}</button>`).join('')}
    </div>
    <div class="gacha-box">
      ${MACHINE(gArea === 'out' ? ['#ffb3c8', '#acd8ff', '#a8e6cf', '#ffe591', '#cdbaf5', '#ffc8a8'] : ['#cdbaf5', '#ffb3c8', '#ffe591', '#acd8ff', '#ffc8a8', '#a8e6cf'])}
      <div>
        <p class="gacha-desc">${gArea === 'out' ? 'やね・かべ・ドア・まど・にわ・そら など' : 'かべがみ・ゆか・ベッド・ソファ・ライト・こもの など'}が でるよ</p>
        <button type="button" class="btn gacha-btn" id="spin" ${s.coins < GACHA_COST ? 'disabled' : ''}>ガチャを まわす<span class="cost">${coinIco}${GACHA_COST}</span></button>
        <p class="gacha-coins">もっている コイン ${coinIco}<b>${s.coins}</b></p>
        ${s.coins < GACHA_COST ? `<p class="gacha-need">コインが たりないよ。<br>クイズ・かきとり・あたらしい かんじを 見ると もらえるよ！</p>` : ''}
        <details class="rates"><summary>でる かくりつ・コインの もらいかた</summary>
          <ul>
            <li>${RARITY[1].s} ${RARITY[1].n} ${RATES[1]}%／${RARITY[2].s} ${RARITY[2].n} ${RATES[2]}%／${RARITY[3].s} ${RARITY[3].n} ${RATES[3]}%</li>
            <li>10回まわすと かならず ${RARITY[2].s} いじょうが でるよ（あと ${Math.max(1, 10 - s.sinceRare)}回）</li>
            <li>もっている パーツが でたら コイン1まい おかえし</li>
            <li>コイン：まいにち はじめて ひらく ＋2／クイズ ＋1〜4／かきとり 80てん ＋1・90てん ＋2（ふでなら ＋1）／あたらしい かんじ 5こ ＋1</li>
            <li>おかねは つかいません</li>
          </ul></details>
      </div>
    </div>
    ${talk('sumire', 'どんな パーツが でるかな？ わくわく！', 'sumire-hop')}`;

  const decoHTML = s => {
    const slots = SLOTS.filter(x => x.area === area);
    if (!slots.some(x => x.id === slot)) slot = slots[0].id;
    const sd = slots.find(x => x.id === slot);
    const items = ITEMS.filter(i => i.slot === slot);
    const cur = s.house[area][slot];
    const have = items.filter(i => s.owned[i.id]);
    const unowned = items.length - have.length;
    return `
    <p class="deco-hint">${AREA_N[area]}の パーツを えらんでね（うえの「そと・なか」で きりかえ）</p>
    <div class="slot-chips" role="tablist">${slots.map(x => {
      const n = ITEMS.filter(i => i.slot === x.id && s.owned[i.id]).length, t = ITEMS.filter(i => i.slot === x.id).length;
      return `<button type="button" class="chip" data-slot="${x.id}" aria-pressed="${x.id === slot}">${x.label}<small>${n}/${t}</small></button>`; }).join('')}</div>
    <div class="item-grid">
      ${sd.optional ? `<button type="button" class="item-tile ${cur ? '' : 'on'}" data-item=""><span class="none">なし</span><span class="nm">なし</span></button>` : ''}
      ${have.map(i => `<button type="button" class="item-tile r${i.rarity} ${cur === i.id ? 'on' : ''}" data-item="${i.id}" aria-label="${escapeHTML(i.name)}">${thumbSVG(i, s.house)}<span class="nm">${escapeHTML(i.name)}</span><span class="rs">${RARITY[i.rarity].s}</span></button>`).join('')}
      ${unowned ? `<div class="item-tile locked"><span class="none">？</span><span class="nm">まだ ${unowned}しゅるい</span></div>` : ''}
    </div>`;
  };

  function bind() {
    el.querySelectorAll('[data-area]').forEach(b => b.addEventListener('click', () => { area = b.dataset.area; render(); }));
    el.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; render(); }));
    el.querySelectorAll('[data-garea]').forEach(b => b.addEventListener('click', () => { gArea = b.dataset.garea; area = gArea; render(); }));
    el.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => { slot = b.dataset.slot; render(); }));
    el.querySelectorAll('[data-item]').forEach(b => b.addEventListener('click', () => { equip(area, slot, b.dataset.item || null); render(); }));
    const spin = el.querySelector('#spin');
    if (spin) spin.addEventListener('click', doSpin);
  }

  function doSpin() {
    const res = pull(gArea);
    if (!res) return;
    const machine = el.querySelector('.machine');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.querySelector('#spin').disabled = true;
    machine.classList.add('spinning');
    setTimeout(() => showResult(res), reduced ? 50 : 1300);
  }

  function showResult({ item, dup, pity }) {
    const s = load(), ov = el.querySelector('.gacha-overlay');
    const r = RARITY[item.rarity];
    ov.hidden = false;
    ov.innerHTML = `
      <div class="gacha-card r${item.rarity}" role="dialog" aria-modal="true" aria-labelledby="gr-name">
        <div class="capsule-open" aria-hidden="true"><span></span><span></span></div>
        <p class="gr-rarity">${r.s} ${r.n}${pity ? '（かくてい！）' : ''}</p>
        <div class="gr-thumb">${thumbSVG(item, s.house)}</div>
        <p class="gr-name" id="gr-name">${escapeHTML(item.name)}</p>
        <p class="gr-sub">${dup ? 'もう もっていたよ。コイン1まい おかえし！' : '<b class="new">NEW!</b> ' + (SLOTS.find(x => x.id === item.slot).label) + 'の パーツ'}</p>
        <div class="btn-row" style="justify-content:center">
          <button type="button" class="btn mint" id="gr-equip">かざってみる</button>
          ${s.coins >= GACHA_COST ? `<button type="button" class="btn" id="gr-again">もう1回（${coinIco}${GACHA_COST}）</button>` : ''}
          <button type="button" class="btn ghost" id="gr-close">とじる</button>
        </div>
      </div>`;
    const area0 = item.slot && SLOTS.find(x => x.id === item.slot).area;
    ov.querySelector('#gr-equip').addEventListener('click', () => { equip(area0, item.slot, item.id); area = area0; slot = item.slot; mode = 'deco'; render(); });
    ov.querySelector('#gr-close').addEventListener('click', () => { area = gArea; render(); });
    const again = ov.querySelector('#gr-again');
    if (again) again.addEventListener('click', () => { render(); doSpin(); });
    ov.querySelector('#gr-equip').focus();
  }
  render();
}
