import { escapeHTML } from '../data.js';
import { icon } from '../icons.js';
import { viewCount, charName } from '../store.js';

// キャラの せりふ。テキスト内の {mimika} {sumire} は 決めた なまえに おきかわる
export const nameText = s => String(s).replace(/\{(mimika|sumire)\}/g, (_, w) => escapeHTML(charName(w)));
export const talk = (who, text, pose) => {
  const img = pose || (who === 'sumire' ? 'sumire-quiz' : 'mimika-wave');
  return `<div class="talk ${who}"><img src="assets/chara/${img}.png" alt="${escapeHTML(charName(who))}"><div class="bubble"><span class="talk-name">${escapeHTML(charName(who))}</span>${nameText(text)}</div></div>`;
};
export const masu = (ch, cls = '') => `<div class="masu ${cls}"><div class="glyph">${escapeHTML(ch)}</div></div>`;
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const viewsBadge = (ch, st) => {
  const n = viewCount(ch, st);
  return n ? `<span class="views" title="見た回数">${icon('eye')}${n}</span>` : '<span class="views zero">まだ</span>';
};
export const relChip = (k, st, cap = '') => `
  <a class="rel-chip" href="#/kanji/${encodeURIComponent(k.kanji)}" aria-label="${escapeHTML(k.kanji)}（${k.grade}年）を ひらく">
    ${masu(k.kanji)}<span class="cap">${cap || k.grade + '年'}<br>${viewsBadge(k.kanji, st)}</span></a>`;
