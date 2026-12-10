// 学習記録（端末内 localStorage のみ。サーバー送信なし）
const KEY = 'fudeusa-kanji-v1';
const def = { views: {}, quizBest: 0, writeBest: {}, stickers: [] };

export function load() {
  let s;
  try { s = { ...def, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { s = { ...def }; }
  // v0.1/0.2 の seen（最後に見た時刻）を views（回数）に移行
  if (s.seen) {
    for (const [k, t] of Object.entries(s.seen)) if (!s.views[k]) s.views[k] = { n: 1, last: t };
    delete s.seen;
  }
  return s;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
export function update(fn) { const s = load(); fn(s); save(s); refreshBadge(); return s; }

// ---- 見た回数 ----
export const viewCount = (ch, s = load()) => (s.views[ch] && s.views[ch].n) || 0;
export function countView(ch) {
  let before = null;
  const s = update(st => {
    before = st.views[ch] ? { ...st.views[ch] } : null;
    st.views[ch] = { n: (before ? before.n : 0) + 1, last: Date.now() };
  });
  return { n: s.views[ch].n, lastBefore: before && before.last };
}
export function topViewed(n = 10, s = load()) {
  return Object.entries(s.views).sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last).slice(0, n)
    .map(([k, v]) => ({ kanji: k, n: v.n }));
}

// ---- シール ----
export const STICKERS = ['🌸', '🎀', '⭐', '🍓', '🐰', '🌈', '🧁', '💎', '🦄', '🍀', '🌙', '🎵', '🍰', '👑', '🫧', '🌷'];
export function giveSticker() {
  let got = null;
  update(s => {
    const left = STICKERS.filter(x => !s.stickers.includes(x));
    got = left.length ? left[Math.floor(Math.random() * left.length)] : null;
    if (got) s.stickers.push(got);
  });
  return got;
}
export function refreshBadge() {
  const n = load().stickers.length;
  document.querySelectorAll('.sticker-count').forEach(el => { el.textContent = n; });
}
