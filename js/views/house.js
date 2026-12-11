// おうち：ガチャ・もようがえ・キャラの なまえ
import { SLOTS, ITEMS, GACHA_ITEMS, sceneSVG, thumbSVG, RARITY } from '../house/parts.js';
import { load, pull, equip, GACHA_COST, RATES, names, setNames, DEFAULT_NAMES } from '../store.js';
import { talk } from './common.js';
import { escapeHTML } from '../data.js';

const AREA_N = { out: 'そと', in: 'なか' };
const coinIco = '<span class="coin" aria-hidden="true">★</span>';
const HAS_BASE = new Set(ITEMS.filter(i => i.base).map(i => i.slot));
const MACHINE = colors => `<svg class="machine" viewBox="0 0 220 260" aria-hidden="true">
  <defs><radialGradient id="mg-dome" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcefff"/></radialGradient>
  <linearGradient id="mg-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc0d4"/><stop offset="1" stop-color="#ff8fb1"/></linearGradient></defs>
  <ellipse cx="110" cy="252" rx="78" ry="6" fill="#6b3a50" opacity=".15"/>
  <rect x="40" y="150" width="140" height="100" rx="18" fill="url(#mg-body)" stroke="#d65c86" stroke-width="4"/>
  <rect x="52" y="160" width="20" height="70" rx="10" fill="#fff" opacity=".4"/>
  <circle cx="110" cy="92" r="78" fill="url(#mg-dome)" stroke="#d65c86" stroke-width="4"/>
  ${[[80, 122, 0], [120, 130, 1], [150, 106, 2], [95, 86, 3], [135, 72, 4], [70, 72, 5], [108, 50, 1], [150, 142, 3], [62, 106, 2]].map(([x, y, i]) => `<g><circle cx="${x}" cy="${y}" r="17" fill="${colors[i]}" stroke="#fff" stroke-width="2"/><path d="M${x - 17} ${y} A17 17 0 0 0 ${x + 17} ${y}Z" fill="#fff" opacity=".85"/><circle cx="${x - 6}" cy="${y - 7}" r="4" fill="#fff" opacity=".8"/></g>`).join('')}
  <path d="M52 56 q22 -30 58 -34" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>
  <rect x="86" y="206" width="48" height="36" rx="9" fill="#c94f78"/><rect x="92" y="212" width="36" height="8" rx="4" fill="#a83c62"/>
  <g class="handle"><circle cx="110" cy="182" r="20" fill="#fff" stroke="#d65c86" stroke-width="4"/><rect x="104" y="166" width="12" height="32" rx="6" fill="#ff8fb1" stroke="#d65c86" stroke-width="2"/></g>
  <circle class="drop" cx="110" cy="226" r="14" fill="#ffe591" stroke="#d9ac3c" stroke-width="3" opacity="0"/>
</svg>`;

export default async function house(el) {
  let area = 'out', mode = 'gacha', slot = 'wall', gArea = 'out';
  const render = () => {
    const s = load(), nm = names();
    const owned = GACHA_ITEMS.filter(i => s.owned[i.id]).length;
    el.innerHTML = `
    <div class="house-l">
      <section class="card house-scene">
        <div class="scene-head">
          <h2 style="margin:0">${escapeHTML(nm.mimika)}と ${escapeHTML(nm.sumire)}の おうち</h2>
          <button type="button" class="btn ghost name-btn" id="rename">なまえを きめる</button>
          <div class="seg" role="tablist" aria-label="ばしょ">
            ${['out', 'in'].map(a => `<button type="button" class="chip" data-area="${a}" aria-pressed="${a === area}">${AREA_N[a]}</button>`).join('')}
          </div>
        </div>
        <div class="scene-box">${sceneSVG(area, s.house)}</div>
        <p class="notice" style="margin:8px 0 0">ずかん：<b>${owned}</b> / ${GACHA_ITEMS.length}しゅるい ／ もっている コイン：${coinIco}<b>${s.coins}</b></p>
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
        <p class="gacha-desc">${gArea === 'out' ? 'かべ・やね・ドア・まど・にわ・そら など' : 'ベッド・カーテン・テーブル・いす・ライト・こもの など'}が でるよ</p>
        <button type="button" class="btn gacha-btn" id="spin" ${s.coins < GACHA_COST ? 'disabled' : ''}>ガチャを まわす<span class="cost">${coinIco}${GACHA_COST}</span></button>
        <p class="gacha-coins">もっている コイン ${coinIco}<b>${s.coins}</b></p>
        ${s.coins < GACHA_COST ? `<p class="gacha-need">コインが たりないよ。<br>クイズ・かきとり・あたらしい かんじを 見ると もらえるよ！</p>` : ''}
        <details class="rates"><summary>でる かくりつ・コインの もらいかた</summary>
          <ul>
            <li>${RARITY[1].s} ${RARITY[1].n} ${RATES[1]}%／${RARITY[2].s} ${RARITY[2].n} ${RATES[2]}%／${RARITY[3].s} ${RARITY[3].n} ${RATES[3]}%</li>
            <li>さいしょは かべ・やね・ドア・まど（なかは ベッド・カーテン・テーブル・いす）から じゅんばんに でるよ</li>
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
    const items = ITEMS.filter(i => i.slot === slot);
    const cur = s.house[area][slot];
    const have = items.filter(i => s.owned[i.id]);
    const unowned = items.filter(i => !i.base).length - have.filter(i => !i.base).length;
    return `
    <p class="deco-hint">${AREA_N[area]}の パーツを えらんでね（うえの「そと・なか」で きりかえ）</p>
    <div class="slot-chips" role="tablist">${slots.map(x => {
      const n = GACHA_ITEMS.filter(i => i.slot === x.id && s.owned[i.id]).length, t = GACHA_ITEMS.filter(i => i.slot === x.id).length;
      return `<button type="button" class="chip" data-slot="${x.id}" aria-pressed="${x.id === slot}">${x.label}<small>${n}/${t}</small></button>`; }).join('')}</div>
    <div class="item-grid">
      ${HAS_BASE.has(slot) ? '' : `<button type="button" class="item-tile ${cur ? '' : 'on'}" data-item=""><span class="none">なし</span><span class="nm">なし</span></button>`}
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
    el.querySelector('#spin')?.addEventListener('click', doSpin);
    el.querySelector('#rename').addEventListener('click', renameDialog);
  }

  function renameDialog() {
    const nm = names(), ov = el.querySelector('.gacha-overlay');
    ov.hidden = false;
    ov.innerHTML = `
      <form class="gacha-card name-card" role="dialog" aria-modal="true" aria-labelledby="nm-title">
        <p class="gr-name" id="nm-title">キャラクターの なまえを きめよう</p>
        <div class="name-grid">
          ${[['mimika', 'mimika-wave', 'うさぎの こ'], ['sumire', 'sumire-quiz', 'ねこの こ']].map(([k, img, cap]) => `
          <label class="name-field"><img src="assets/chara/${img}.png" alt=""><span>${cap}</span>
            <input name="${k}" value="${escapeHTML(nm[k])}" maxlength="8" autocomplete="off" placeholder="${DEFAULT_NAMES[k]}"></label>`).join('')}
        </div>
        <p class="name-note">8もじ まで。からっぽに すると「${DEFAULT_NAMES.mimika}」「${DEFAULT_NAMES.sumire}」に もどるよ</p>
        <p class="ng" id="nm-msg" aria-live="polite" style="min-height:1.2em;margin:0"></p>
        <div class="btn-row" style="justify-content:center">
          <button type="submit" class="btn mint">けってい</button>
          <button type="button" class="btn ghost" id="nm-reset">もとに もどす</button>
          <button type="button" class="btn ghost" id="nm-close">やめる</button>
        </div>
      </form>`;
    const f = ov.querySelector('form');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const a = f.mimika.value.trim(), b = f.sumire.value.trim();
      if (a && b && a === b) { ov.querySelector('#nm-msg').textContent = 'ふたりに ちがう なまえを つけてね'; return; }
      setNames({ mimika: a, sumire: b }); render();
    });
    ov.querySelector('#nm-reset').addEventListener('click', () => { f.mimika.value = DEFAULT_NAMES.mimika; f.sumire.value = DEFAULT_NAMES.sumire; });
    ov.querySelector('#nm-close').addEventListener('click', () => render());
    f.mimika.focus();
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

  function showResult({ item, dup, pity, placed }) {
    const s = load(), ov = el.querySelector('.gacha-overlay');
    const r = RARITY[item.rarity], sl = SLOTS.find(x => x.id === item.slot);
    ov.hidden = false;
    ov.innerHTML = `
      <div class="gacha-card r${item.rarity}" role="dialog" aria-modal="true" aria-labelledby="gr-name">
        <div class="capsule-open" aria-hidden="true"><span></span><span></span></div>
        <p class="gr-rarity">${r.s} ${r.n}${pity ? '（かくてい！）' : ''}</p>
        <div class="gr-thumb">${thumbSVG(item, s.house)}</div>
        <p class="gr-name" id="gr-name">${escapeHTML(item.name)}</p>
        <p class="gr-sub">${dup ? 'もう もっていたよ。コイン1まい おかえし！' : `<b class="new">NEW!</b> ${sl.label}の パーツ${placed ? ' ── おうちに かざったよ！' : ''}`}</p>
        <div class="btn-row" style="justify-content:center">
          ${placed ? `<button type="button" class="btn mint" id="gr-see">おうちを 見る</button>` : `<button type="button" class="btn mint" id="gr-equip">かざってみる</button>`}
          ${s.coins >= GACHA_COST ? `<button type="button" class="btn" id="gr-again">もう1回（${coinIco}${GACHA_COST}）</button>` : ''}
          <button type="button" class="btn ghost" id="gr-close">とじる</button>
        </div>
      </div>`;
    const area0 = sl.area;
    ov.querySelector('#gr-equip')?.addEventListener('click', () => { equip(area0, item.slot, item.id); area = area0; slot = item.slot; mode = 'deco'; render(); });
    ov.querySelector('#gr-see')?.addEventListener('click', () => { area = area0; render(); });
    ov.querySelector('#gr-close').addEventListener('click', () => { area = gArea; render(); });
    ov.querySelector('#gr-again')?.addEventListener('click', () => { area = gArea; render(); doSpin(); });
    (ov.querySelector('#gr-see') || ov.querySelector('#gr-equip')).focus();
  }
  render();
}
