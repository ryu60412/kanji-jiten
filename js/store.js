// 学習記録・ごほうび・キャラの なまえ（端末内 localStorage のみ。サーバー送信なし・課金なし）
import { GACHA_ITEMS, STARTER, DEFAULT_HOUSE, itemById, slotById } from './house/parts.js';

const KEY = 'fudeusa-kanji-v1';
const VER = 5;
export const DEFAULT_NAMES = { mimika: 'みみか', sumire: 'すみれ' };
const clone = o => JSON.parse(JSON.stringify(o));
const def = () => ({ ver: VER, views: {}, quizBest: 0, writeBest: {}, coins: 0, owned: {}, house: clone(DEFAULT_HOUSE),
  pulls: 0, sinceRare: 0, lastDaily: '', newSeen: 0, writeCoinDay: {}, names: { ...DEFAULT_NAMES }, welcomed: false });
const today = () => new Date().toLocaleDateString('sv');
// v0.4 で「さいしょから もっていた」パーツ（v0.5 から なにもない へやで スタート）
const OLD_STARTER = ['sky-hare', 'tree-sakura', 'ground-shibafu', 'wall-muji-milk', 'roof-sankaku-pink', 'door-arch-lav', 'window-maru-pink',
  'wallpaper-stripe-pink', 'floor-plank-choco', 'curtain-futsu-lav', 'walldeco-shashin', 'shelf-hondana-milk', 'bed-futsu-pink', 'chair-sofa-lav', 'table-maru-milk'];

export function load() {
  let s, raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  s = { ...def(), ...(raw || {}) };
  if (raw && !raw.ver) s.ver = 0;                          // v0.4 までの データ
  if (s.seen) { for (const [k, t] of Object.entries(s.seen)) if (!s.views[k]) s.views[k] = { n: 1, last: t }; delete s.seen; }
  if (Array.isArray(s.stickers)) { s.coins += s.stickers.length * 3; delete s.stickers; }
  if ((s.ver || 0) < 5) {                                  // v0.4 → v0.5：さいしょの パーツを かたづける
    for (const id of OLD_STARTER) if (s.owned[id] === 1) delete s.owned[id];
    s.ver = VER;
  }
  s.names = { ...DEFAULT_NAMES, ...(s.names || {}) };
  for (const id of STARTER) s.owned[id] = s.owned[id] || 1;
  for (const area of ['out', 'in']) {
    s.house[area] = s.house[area] || {};
    for (const [slot, id] of Object.entries(DEFAULT_HOUSE[area])) {
      const cur = s.house[area][slot];
      if (!(slot in s.house[area]) || (cur && (!itemById[cur] || !s.owned[cur]))) s.house[area][slot] = id;
    }
  }
  return s;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function update(fn) { const s = load(); fn(s); save(s); refreshBadge(); return s; }

// ---- キャラの なまえ ----
export const names = () => load().names;
export const charName = who => names()[who] || DEFAULT_NAMES[who];
export function setNames(n) {
  const clean = (v, d) => { v = String(v || '').replace(/[<>&"'`]/g, '').trim().slice(0, 8); return v || d; };
  update(s => { s.names = { mimika: clean(n.mimika, DEFAULT_NAMES.mimika), sumire: clean(n.sumire, DEFAULT_NAMES.sumire) }; });
  dispatchEvent(new CustomEvent('names'));
}

// ---- コイン ----
export function addCoins(n, reason) {
  if (!n) return 0;
  update(s => { s.coins += n; });
  dispatchEvent(new CustomEvent('coins', { detail: { n, reason } }));
  return n;
}
export function welcomeBonus() {
  if (load().welcomed) return 0;
  update(s => { s.welcomed = true; });
  return addCoins(6, 'おひっこし おめでとう！ ガチャで おうちを つくろう');
}
export function dailyBonus() {
  const s = load();
  if (s.lastDaily === today()) return 0;
  update(x => { x.lastDaily = today(); });
  return addCoins(2, 'きょうも きてくれて ありがとう！');
}
export function writeReward(ch, score, { brush, traced }) {
  if (traced || score < 80) return 0;
  const s = load();
  if (s.writeCoinDay[ch] === today()) return 0;
  update(x => { x.writeCoinDay[ch] = today(); });
  const n = (score >= 90 ? 2 : 1) + (brush && score >= 90 ? 1 : 0);
  return addCoins(n, brush && score >= 90 ? 'ふでで じょうずに かけたね！' : 'じょうずに かけたね！');
}
export const quizReward = correct => addCoins(Math.floor(correct / 3) + (correct >= 8 ? 1 : 0), `クイズ ${correct}もん せいかい！`);

// ---- 見た回数 ----
export const viewCount = (ch, s = load()) => (s.views[ch] && s.views[ch].n) || 0;
export function countView(ch) {
  let before = null, bonus = false;
  const s = update(st => {
    before = st.views[ch] ? { ...st.views[ch] } : null;
    st.views[ch] = { n: (before ? before.n : 0) + 1, last: Date.now() };
    if (!before) { st.newSeen = (st.newSeen || 0) + 1; bonus = st.newSeen % 5 === 0; }
  });
  if (bonus) addCoins(1, 'あたらしい かんじを 5こ 見たよ！');
  return { n: s.views[ch].n, lastBefore: before && before.last };
}
export function topViewed(n = 10, s = load()) {
  return Object.entries(s.views).sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last).slice(0, n).map(([k, v]) => ({ kanji: k, n: v.n }));
}

// ---- ガチャ ----
export const GACHA_COST = 3;
export const RATES = { 1: 70, 2: 25, 3: 5 };
// まだ ひとつも もっていない 「だいじな パーツ」は さきに でる（おうちが はやく かたちに なる）
export const ESSENTIAL = { out: ['wall', 'roof', 'door', 'window'], in: ['bed', 'curtain', 'table', 'chair'] };
export const itemSlotArea = i => slotById[i.slot].area;
export function pull(area) {
  const s = load();
  if (s.coins < GACHA_COST) return null;
  const pity = s.sinceRare >= 9;
  const roll = Math.random() * 100;
  let rarity = roll < RATES[3] ? 3 : roll < RATES[3] + RATES[2] ? 2 : 1;
  if (pity && rarity === 1) rarity = 2;
  const ownsSlot = slot => GACHA_ITEMS.some(i => i.slot === slot && s.owned[i.id]);
  const need = ESSENTIAL[area].find(slot => !ownsSlot(slot));
  let pool = GACHA_ITEMS.filter(i => itemSlotArea(i) === area && i.rarity === rarity && (!need || i.slot === need));
  if (!pool.length) pool = GACHA_ITEMS.filter(i => itemSlotArea(i) === area && (!need || i.slot === need));
  const fresh = pool.filter(i => !s.owned[i.id]);
  const list = fresh.length && Math.random() < .8 ? fresh : pool;
  const item = list[Math.floor(Math.random() * list.length)];
  const dup = !!s.owned[item.id];
  const placed = !s.house[area][item.slot];               // からっぽの ばしょなら すぐ かざる
  update(x => {
    x.coins -= GACHA_COST; x.pulls++;
    x.sinceRare = item.rarity >= 2 ? 0 : x.sinceRare + 1;
    x.owned[item.id] = (x.owned[item.id] || 0) + 1;
    if (dup) x.coins += 1;
    if (placed) x.house[area][item.slot] = item.id;
  });
  return { item, dup, placed, pity: pity && rarity === 2 };
}
export function equip(area, slot, id) { update(s => { s.house[area][slot] = id; }); }

export function refreshBadge() {
  const n = load().coins;
  document.querySelectorAll('.coin-count').forEach(el => { el.textContent = n; });
}
export const giveSticker = () => { addCoins(1, 'ごほうび'); return null; };
