// 学習記録・ごほうび（端末内 localStorage のみ。サーバー送信なし・課金なし）
import { ITEMS, STARTER, DEFAULT_HOUSE, itemById } from './house/parts.js';

const KEY = 'fudeusa-kanji-v1';
const def = () => ({ views: {}, quizBest: 0, writeBest: {}, coins: 0, owned: {}, house: JSON.parse(JSON.stringify(DEFAULT_HOUSE)),
  pulls: 0, sinceRare: 0, lastDaily: '', newSeen: 0, writeCoinDay: {} });
const today = () => new Date().toLocaleDateString('sv');

export function load() {
  let s;
  try { s = { ...def(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { s = def(); }
  if (s.seen) { for (const [k, t] of Object.entries(s.seen)) if (!s.views[k]) s.views[k] = { n: 1, last: t }; delete s.seen; }
  if (Array.isArray(s.stickers)) { s.coins += s.stickers.length * 3; delete s.stickers; }   // シール1まい → コイン3まい に こうかん
  for (const id of STARTER) if (!s.owned[id]) s.owned[id] = 1;
  for (const area of ['out', 'in']) for (const [slot, id] of Object.entries(DEFAULT_HOUSE[area]))
    if (!(slot in s.house[area]) || (s.house[area][slot] && !itemById[s.house[area][slot]])) s.house[area][slot] = id;
  return s;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function update(fn) { const s = load(); fn(s); save(s); refreshBadge(); return s; }

// ---- コイン ----
export function addCoins(n, reason) {
  if (!n) return 0;
  update(s => { s.coins += n; });
  dispatchEvent(new CustomEvent('coins', { detail: { n, reason } }));
  return n;
}
export function dailyBonus() {
  const s = load();
  if (s.lastDaily === today()) return 0;
  update(x => { x.lastDaily = today(); });
  return addCoins(2, 'きょうも きてくれて ありがとう！');
}
// かきとり：同じ字は 1日1回だけ コインが もらえる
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
export const RATES = { 1: 70, 2: 25, 3: 5 };   // % （10回ごとに レア いじょう かくてい）
export function pull(area) {
  const s = load();
  if (s.coins < GACHA_COST) return null;
  const pity = s.sinceRare >= 9;
  let roll = Math.random() * 100, rarity = roll < RATES[3] ? 3 : roll < RATES[3] + RATES[2] ? 2 : 1;
  if (pity && rarity === 1) rarity = 2;
  const pool = ITEMS.filter(i => itemSlotArea(i) === area && i.rarity === rarity);
  const fresh = pool.filter(i => !s.owned[i.id]);
  const list = fresh.length && Math.random() < .8 ? fresh : pool;      // まだ もってない ものが でやすい
  const item = list[Math.floor(Math.random() * list.length)];
  const dup = !!s.owned[item.id];
  update(x => {
    x.coins -= GACHA_COST; x.pulls++;
    x.sinceRare = rarity >= 2 ? 0 : x.sinceRare + 1;
    x.owned[item.id] = (x.owned[item.id] || 0) + 1;
    if (dup) x.coins += 1;                                                // かぶったら コイン1まい おかえし
  });
  return { item, dup, pity: pity && rarity === 2 };
}
const AREA = { sky: 'out', tree: 'out', ground: 'out', wall: 'out', roof: 'out', door: 'out', window: 'out', roofdeco: 'out', fence: 'out', garden: 'out' };
export const itemSlotArea = i => AREA[i.slot] || 'in';
export function equip(area, slot, id) { update(s => { s.house[area][slot] = id; }); }

export function refreshBadge() {
  const n = load().coins;
  document.querySelectorAll('.coin-count').forEach(el => { el.textContent = n; });
}
// 旧版との互換（v0.3 までの giveSticker）
export const giveSticker = () => { addCoins(1, 'ごほうび'); return null; };
