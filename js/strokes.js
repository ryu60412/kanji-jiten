// 書き順データ（KanjiVG / CC BY-SA 3.0）の読み込み・描画
const CDN = 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/';
const cache = new Map();
export const VB = 109;
export const hexOf = ch => ch.codePointAt(0).toString(16).padStart(5, '0');

// KanjiVG の 筆画タイプ（kvg:type）→ おわりかた（めやす）
const HANE = '㇁㇂㇃㇆㇈㇉㇊㇌㇎㇖㇚㇟㇠㇡';
const HARAI = '㇀㇇㇋㇏㇒㇓㇛㇜㇝㇙';
export function endingOf(type) {
  const c = (type || '').trim()[0] || '';
  return HANE.includes(c) ? 'hane' : HARAI.includes(c) ? 'harai' : 'tome';
}

export async function getStrokes(ch) {
  if (cache.has(ch)) return cache.get(ch);
  const file = `${hexOf(ch)}.svg`;
  let text = null;
  for (const url of [`data/kanjivg/${file}`, CDN + file]) {
    try { const r = await fetch(url); if (r.ok) { text = await r.text(); break; } } catch {}
  }
  if (!text) { cache.set(ch, null); return null; }
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const list = [...doc.querySelectorAll('path')]
    .map(p => ({ id: p.getAttribute('id') || '', d: p.getAttribute('d'), type: p.getAttribute('kvg:type') || '' }))
    .filter(p => /-s\d+$/.test(p.id))
    .sort((a, b) => +a.id.match(/-s(\d+)$/)[1] - +b.id.match(/-s(\d+)$/)[1]);
  const paths = list.map(p => p.d);
  const res = { paths, points: paths.map(d => samplePath(d, 32)), types: list.map(p => p.type), endings: list.map(p => endingOf(p.type)) };
  cache.set(ch, res);
  return res;
}

export function samplePath(d, n) {
  const svg = document.getElementById('measure');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d); svg.appendChild(p);
  const L = p.getTotalLength(), pts = [];
  for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / (n - 1)); pts.push([q.x, q.y]); }
  p.remove();
  return pts;
}

// 書き順SVG。ghost を つけると 漢字ぜんたいを うすい グレーで 下に しく
export function strokeSVG(data, { upto = Infinity, highlightLast = false, numbers = false, color = '#222', width = 4, ghost = null } = {}) {
  const n = Math.min(upto, data.paths.length);
  let s = `<svg viewBox="0 0 ${VB} ${VB}" aria-hidden="true">`;
  if (ghost) data.paths.forEach(d => { s += `<path d="${d}" fill="none" stroke="${ghost}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`; });
  data.paths.forEach((d, i) => {
    if (i >= n) return;
    const c = highlightLast && i === n - 1 ? '#e8638e' : color;
    s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${highlightLast && i === n - 1 ? width + 1 : width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  if (numbers) data.points.slice(0, n).forEach(([[x, y]], i) => {
    s += `<circle cx="${x}" cy="${y}" r="5" fill="#ff8fb1"/><text x="${x}" y="${y + 2.6}" font-size="7" text-anchor="middle" fill="#fff" font-weight="700">${i + 1}</text>`;
  });
  return s + '</svg>';
}

export function animate(container, data, { speed = 1, onStroke } = {}) {
  container.innerHTML = `<svg viewBox="0 0 ${VB} ${VB}" aria-hidden="true"></svg>`;
  const svg = container.firstChild;
  let cancelled = false, i = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function next() {
    if (cancelled || i >= data.paths.length) return;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', data.paths[i]);
    Object.assign(p.style, { fill: 'none', stroke: '#222', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' });
    svg.appendChild(p);
    const L = p.getTotalLength();
    onStroke && onStroke(i + 1);
    if (reduced) { i++; setTimeout(next, 300); return; }
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    p.getBoundingClientRect();
    const dur = Math.max(350, L * 12) / speed;
    p.style.transition = `stroke-dashoffset ${dur}ms linear`;
    p.style.strokeDashoffset = 0;
    i++; setTimeout(next, dur + 250 / speed);
  }
  next();
  return () => { cancelled = true; };
}
