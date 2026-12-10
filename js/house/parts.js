// =========================================================
// みみかと すみれの おうち — パーツカタログ（すべて SVG で描画）
// 形（shape）× 色（10色）の組み合わせで たくさんの パーツを つくる
// =========================================================
export const COLORS = [
  { k: 'pink',  n: 'ピンク',       m: '#ffb3c8', l: '#ffe2ec', d: '#e8789a' },
  { k: 'lav',   n: 'ラベンダー',   m: '#cdbaf5', l: '#efe8ff', d: '#9a82d6' },
  { k: 'mint',  n: 'ミント',       m: '#a8e6cf', l: '#e2f8ef', d: '#58b894' },
  { k: 'lemon', n: 'レモン',       m: '#ffe591', l: '#fff7d6', d: '#d9ac3c' },
  { k: 'peach', n: 'ピーチ',       m: '#ffc8a8', l: '#ffebdf', d: '#e08b62' },
  { k: 'sky',   n: 'そらいろ',     m: '#acd8ff', l: '#e3f2ff', d: '#6aa3dc' },
  { k: 'milk',  n: 'ミルク',       m: '#fffafc', l: '#ffffff', d: '#e7b9c9' },
  { k: 'choco', n: 'ミルクチョコ', m: '#c49a82', l: '#ead6ca', d: '#8a5d48' },
  { k: 'yume',  n: 'ゆめかわ',     m: 'url(#g-yume)', l: '#fff0fb', d: '#c18ad8', bonus: 1 },
  { k: 'gold',  n: 'キラキラゴールド', m: 'url(#g-gold)', l: '#fff5d4', d: '#c9971c', bonus: 1 },
];

export const DEFS = `<defs>
<linearGradient id="g-yume" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc4e1"/><stop offset=".35" stop-color="#dcc6ff"/><stop offset=".7" stop-color="#c2e9ff"/><stop offset="1" stop-color="#c9f5de"/></linearGradient>
<linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#f3c446"/><stop offset="1" stop-color="#ffe59a"/></linearGradient>
<radialGradient id="g-glow"><stop offset="0" stop-color="#fff7c2" stop-opacity=".9"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient>
</defs>`;

// ---- かたちの道具 ----
const heartD = (cx, cy, s) => `M${cx},${cy + s * .9} C${cx - s * 1.5},${cy - s * .1} ${cx - s * .65},${cy - s * 1.15} ${cx},${cy - s * .35} C${cx + s * .65},${cy - s * 1.15} ${cx + s * 1.5},${cy - s * .1} ${cx},${cy + s * .9} Z`;
const starP = (cx, cy, r, ri = r * .48) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? ri : r;
  return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
}).join(' ');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const scatter = (n, seed, x0, y0, w, h, fn) => { const r = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += fn(x0 + r() * w, y0 + r() * h, r(), i); return s; };
const cloud = (x, y, s = 1, f = '#fff') => `<g fill="${f}"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${20 * s}"/><ellipse cx="${x + 28 * s}" cy="${y - 10 * s}" rx="${28 * s}" ry="${24 * s}"/><ellipse cx="${x + 56 * s}" cy="${y}" rx="${30 * s}" ry="${18 * s}"/></g>`;
const flower = (x, y, c, r = 6) => `<g><circle cx="${x - r}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x + r}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y - r}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y + r}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .7}" fill="#ffe27a"/></g>`;
const bow = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-22 -18 -30 10 0 2 Z M0 0 C22 -18 30 10 0 2 Z" fill="${c}" stroke="#d65c86" stroke-width="2"/><path d="M-2 2 L-12 22 M2 2 L12 22" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle r="5" fill="#ff8fb1"/></g>`;
const FLOWER_COLS = ['#ff9ec0', '#ffd36e', '#c7a8ff', '#ffffff', '#9fd4ff'];

// ---- もよう（かべ・かべがみ・ゆか） ----
const PATTERNS = { muji: 'むじ', stripe: 'しましま', dot: 'みずたま', check: 'チェック', brick: 'レンガ', heart: 'ハート' };
function pattern(id, c, kind, s = 40) {
  let inner = `<rect width="${s}" height="${s}" fill="${c.m}"/>`;
  if (kind === 'stripe') inner += `<rect width="${s / 2}" height="${s}" fill="${c.l}" opacity=".85"/>`;
  if (kind === 'dot') inner += `<circle cx="${s / 4}" cy="${s / 4}" r="${s / 9}" fill="${c.l}"/><circle cx="${s * .75}" cy="${s * .75}" r="${s / 9}" fill="${c.l}"/>`;
  if (kind === 'check') inner += `<rect width="${s / 2}" height="${s / 2}" fill="${c.l}" opacity=".9"/><rect x="${s / 2}" y="${s / 2}" width="${s / 2}" height="${s / 2}" fill="${c.l}" opacity=".9"/>`;
  if (kind === 'brick') inner += `<path d="M0 ${s / 2}H${s}M0 ${s}H${s}M${s / 2} 0V${s / 2}M0 ${s / 2}V${s}" stroke="${c.d}" stroke-width="2" opacity=".35"/>`;
  if (kind === 'heart') inner += `<path d="${heartD(s / 2, s / 2, s / 6)}" fill="${c.l}"/>`;
  if (kind === 'plank') inner += `<path d="M0 ${s / 2}H${s}M${s * .3} 0V${s / 2}M${s * .8} ${s / 2}V${s}" stroke="${c.d}" stroke-width="2" opacity=".3"/>`;
  if (kind === 'tile') inner += `<path d="M0 0H${s}V${s}" fill="none" stroke="${c.l}" stroke-width="3"/>`;
  return `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse">${inner}</pattern>`;
}

// =========================================================
// スロット（パーツの ばしょ）
// =========================================================
export const SLOTS = [
  { id: 'sky',      area: 'out', label: 'そら',       box: [0, 0, 800, 400] },
  { id: 'tree',     area: 'out', label: 'き',         box: [10, 140, 240, 270], optional: true },
  { id: 'ground',   area: 'out', label: 'にわ',       box: [0, 370, 800, 150] },
  { id: 'wall',     area: 'out', label: 'かべ',       box: [240, 195, 320, 215] },
  { id: 'roof',     area: 'out', label: 'やね',       box: [205, 40, 390, 190] },
  { id: 'door',     area: 'out', label: 'ドア',       box: [345, 280, 110, 130], bg: '#fde9ef' },
  { id: 'window',   area: 'out', label: 'まど',       box: [270, 220, 260, 100], bg: '#fde9ef' },
  { id: 'roofdeco', area: 'out', label: 'やねかざり', box: [330, 10, 260, 170], optional: true },
  { id: 'fence',    area: 'out', label: 'さく',       box: [0, 370, 260, 90], optional: true },
  { id: 'garden',   area: 'out', label: 'にわかざり', box: [585, 270, 210, 230], optional: true },
  { id: 'wallpaper', area: 'in', label: 'かべがみ',   box: [0, 0, 800, 370] },
  { id: 'floor',    area: 'in',  label: 'ゆか',       box: [0, 360, 800, 160] },
  { id: 'curtain',  area: 'in',  label: 'まど',       box: [60, 25, 220, 220], bg: '#fdf0f4' },
  { id: 'walldeco', area: 'in',  label: 'かべかざり', box: [285, 35, 170, 160], optional: true, bg: '#fdf0f4' },
  { id: 'lamp',     area: 'in',  label: 'ライト',     box: [455, 0, 120, 200], optional: true, bg: '#fdf0f4' },
  { id: 'shelf',    area: 'in',  label: 'たな',       box: [630, 110, 165, 300] },
  { id: 'rug',      area: 'in',  label: 'ラグ',       box: [265, 385, 310, 110], optional: true, bg: '#f3e2d4' },
  { id: 'bed',      area: 'in',  label: 'ベッド',     box: [15, 175, 285, 285] },
  { id: 'chair',    area: 'in',  label: 'いす',       box: [500, 280, 150, 175] },
  { id: 'table',    area: 'in',  label: 'テーブル',   box: [335, 320, 170, 125] },
  { id: 'item',     area: 'in',  label: 'こもの',     box: [365, 245, 110, 105], optional: true },
];
export const slotById = Object.fromEntries(SLOTS.map(s => [s.id, s]));

// =========================================================
// パーツ定義
// =========================================================
export const ITEMS = [];
const add = (slot, id, name, rarity, draw, extra = {}) => ITEMS.push({ id: `${slot}-${id}`, slot, name, rarity: Math.min(3, rarity), draw, ...extra });
const colored = (slot, shapes) => shapes.forEach(([sid, sname, r, fn]) => COLORS.forEach(c =>
  add(slot, `${sid}-${c.k}`, `${c.n}の ${sname}`, r + (c.bonus || 0), (env, uid) => fn(c, uid, env), { color: c.k })));

// ---------- そら ----------
const SKIES = [
  ['hare', 'はれの そら', 1, ['#9fd4ff', '#eaf6ff'], () => cloud(90, 90) + cloud(560, 60, .8) + cloud(660, 160, .6)],
  ['yuuyake', 'ゆうやけ', 1, ['#ffb59a', '#ffe8d2'], () => `<circle cx="640" cy="130" r="52" fill="#ffa96b" opacity=".9"/>` + cloud(110, 90, 1, '#ffe1ea') + cloud(470, 60, .7, '#ffe1ea')],
  ['yuki', 'ゆきの そら', 1, ['#c9dcf2', '#f2f7ff'], () => scatter(70, 7, 0, 0, 800, 400, (x, y, r) => `<circle cx="${x}" cy="${y}" r="${2 + r * 4}" fill="#fff"/>`)],
  ['yozora', 'ほしぞら', 2, ['#2f2b63', '#6a58a6'], () => `<circle cx="650" cy="95" r="38" fill="#fff3a8"/><circle cx="667" cy="84" r="34" fill="#3a3473"/>` + scatter(40, 11, 0, 0, 800, 330, (x, y, r) => r > .8 ? `<polygon points="${starP(x, y, 7)}" fill="#fff6c4"/>` : `<circle cx="${x}" cy="${y}" r="${1 + r * 2}" fill="#fff"/>`)],
  ['niji', 'にじの そら', 2, ['#a8dcff', '#f1faff'], () => ['#ff9eb5', '#ffc48a', '#ffe98a', '#a8e6a0', '#9fd0ff', '#c6a8ff'].map((c, i) => `<path d="M${40 + i * 14} 400 A${360 - i * 14} ${300 - i * 14} 0 0 1 ${760 - i * 14} 400" fill="none" stroke="${c}" stroke-width="14" opacity=".8"/>`).join('') + cloud(40, 380, 1.1) + cloud(680, 380, 1.1)],
  ['sakura', 'さくらの そら', 2, ['#ffd1e3', '#fff3f8'], () => scatter(45, 5, 0, 0, 800, 380, (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="#ff9ec0" opacity=".8" transform="rotate(${r * 180} ${x} ${y})"/>`)],
  ['aurora', 'オーロラ', 3, ['#1e2a55', '#4b5aa3'], () => `<path d="M0 120 C180 40 320 200 520 90 S760 60 800 120 V200 C620 150 520 260 330 190 S100 160 0 220Z" fill="#7ff0c7" opacity=".45"/><path d="M0 170 C200 110 360 240 560 150 S760 140 800 180 V230 C600 200 470 290 300 240 S80 230 0 260Z" fill="#ff9ee0" opacity=".35"/>` + scatter(30, 3, 0, 0, 800, 300, (x, y, r) => `<circle cx="${x}" cy="${y}" r="${1 + r * 1.6}" fill="#fff"/>`)],
  ['uchu', 'うちゅう', 3, ['#2a1f4f', '#6b3f8f'], () => `<circle cx="140" cy="110" r="40" fill="#ffb3d1"/><ellipse cx="140" cy="110" rx="70" ry="16" fill="none" stroke="#ffe591" stroke-width="7" transform="rotate(-15 140 110)"/><circle cx="660" cy="80" r="22" fill="#a8e6cf"/><circle cx="560" cy="170" r="12" fill="#acd8ff"/>` + scatter(45, 9, 0, 0, 800, 360, (x, y, r) => r > .85 ? `<polygon points="${starP(x, y, 6)}" fill="#fff6c4"/>` : `<circle cx="${x}" cy="${y}" r="${1 + r * 2}" fill="#fff"/>`)],
];
export const SKY_GLASS = {};
SKIES.forEach(([id, name, r, [a, b], extra]) => {
  SKY_GLASS[`sky-${id}`] = [a, b];
  add('sky', id, name, r, () => `<linearGradient id="sk-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect width="800" height="400" fill="url(#sk-${id})"/>${extra()}`);
});

// ---------- にわ（じめん） ----------
const groundBase = (f, edge) => `<path d="M0 392 C120 376 240 400 400 388 S680 376 800 392 V520 H0Z" fill="${f}"/><path d="M0 392 C120 376 240 400 400 388 S680 376 800 392" fill="none" stroke="${edge}" stroke-width="6"/>`;
const pathStones = (f) => [[400, 412, 34], [395, 440, 38], [405, 472, 44], [398, 506, 50]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="10" fill="${f}"/>`).join('');
[
  ['shibafu', 'しばふ', 1, () => groundBase('#a5e3a6', '#86d18c') + pathStones('#fff1dc') + scatter(30, 2, 0, 400, 800, 110, (x, y) => `<path d="M${x} ${y}l4 -9 l4 9" stroke="#7cc584" stroke-width="2.5" fill="none" stroke-linecap="round"/>`)],
  ['ohana', 'おはなばたけ', 2, () => groundBase('#a5e3a6', '#86d18c') + pathStones('#fff1dc') + scatter(36, 4, 0, 405, 800, 105, (x, y, r, i) => Math.abs(x - 400) < 60 ? '' : flower(x, y, FLOWER_COLS[i % 5], 5))],
  ['suna', 'すなはま', 1, () => groundBase('#ffe6b8', '#f5d08f') + scatter(10, 6, 0, 410, 800, 100, (x, y, r) => Math.abs(x - 400) < 50 ? '' : r > .5 ? `<polygon points="${starP(x, y, 11)}" fill="#ffab8a"/>` : `<path d="M${x - 9} ${y + 5} Q${x} ${y - 14} ${x + 9} ${y + 5}Z" fill="#ffd2df" stroke="#e8a2b8"/>`)],
  ['yuki', 'ゆきの にわ', 1, () => groundBase('#f6faff', '#d9e6f5') + pathStones('#e6eef9') + `<ellipse cx="120" cy="470" rx="70" ry="22" fill="#fff"/><ellipse cx="690" cy="480" rx="80" ry="24" fill="#fff"/>`],
  ['cookie', 'クッキーの みち', 2, () => groundBase('#a5e3a6', '#86d18c') + [[400, 414, 22], [392, 446, 26], [408, 482, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * .55}" fill="#e7b57a" stroke="#c98d4f" stroke-width="2"/><circle cx="${x - 10}" cy="${y - 2}" r="3" fill="#7a4a32"/><circle cx="${x + 12}" cy="${y + 3}" r="3" fill="#7a4a32"/>`).join('') + scatter(20, 8, 0, 410, 800, 100, (x, y, r, i) => Math.abs(x - 400) < 70 ? '' : `<rect x="${x}" y="${y}" width="10" height="4" rx="2" fill="${FLOWER_COLS[i % 5]}" transform="rotate(${r * 180} ${x} ${y})"/>`)],
  ['kumo', 'くもの うえ', 3, () => `<rect y="392" width="800" height="128" fill="#ffeef6"/>` + scatter(26, 12, -20, 370, 840, 40, (x, y, r) => `<circle cx="${x}" cy="${y + 20}" r="${30 + r * 20}" fill="#fff"/>`) + pathStones('#ffd7e8')],
].forEach(([id, n, r, fn]) => add('ground', id, n, r, fn));

// ---------- き ----------
const trunk = (f = '#b98563') => `<path d="M112 400 C118 340 114 300 122 260 L142 260 C150 300 146 340 152 400Z" fill="${f}"/>`;
[
  ['sakura', 'さくらの き', 1, () => trunk() + `<g fill="#ffc2d6">${[[100, 230, 52], [160, 220, 56], [130, 180, 58], [80, 190, 40], [185, 180, 40]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` + scatter(14, 3, 60, 150, 170, 120, (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#ff9ec0"/>`)],
  ['ringo', 'りんごの き', 1, () => trunk() + `<g fill="#8fd694">${[[100, 230, 52], [160, 220, 56], [130, 178, 58]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` + [[95, 210], [150, 240], [170, 190], [120, 170], [110, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ff6f7d"/>`).join('')],
  ['marui', 'まるい き', 1, () => trunk() + `<circle cx="132" cy="205" r="78" fill="#9ddca0"/><circle cx="110" cy="185" r="22" fill="#b9e8bb"/>`],
  ['wataame', 'わたあめの き', 2, () => `<rect x="128" y="250" width="10" height="150" rx="5" fill="#fff"/>` + `<circle cx="108" cy="215" r="48" fill="#ffd0e4"/><circle cx="158" cy="205" r="48" fill="#cfe7ff"/><circle cx="133" cy="170" r="48" fill="#e6d7ff"/>`],
  ['candy', 'キャンディの き', 2, () => `<rect x="127" y="250" width="12" height="150" rx="6" fill="#fff" stroke="#ff9ec0" stroke-width="3" stroke-dasharray="8 6"/><circle cx="133" cy="200" r="66" fill="#ffd0e4"/>` + [0, 1, 2, 3].map(i => `<path d="M133 200 m0 -${60 - i * 14} a${60 - i * 14} ${60 - i * 14} 0 0 1 0 ${120 - i * 28}" fill="none" stroke="${['#ff7fa8', '#fff', '#b9a0f5', '#fff'][i]}" stroke-width="8"/>`).join('')],
  ['niji', 'にじの き', 3, () => trunk() + ['#ffb3c8', '#ffd59a', '#fff09a', '#b6eba6', '#acd8ff', '#d1b6ff'].map((c, i) => `<circle cx="133" cy="${220 - i * 14}" r="${84 - i * 12}" fill="${c}"/>`).join('')],
  ['hoshi', 'ほしの き', 3, () => trunk() + `<path d="M133 110 L215 290 H51Z" fill="#8fd694" stroke="#6fbf76" stroke-width="4" stroke-linejoin="round"/>` + `<polygon points="${starP(133, 110, 22)}" fill="url(#g-gold)" stroke="#c9971c" stroke-width="2"/>` + [[110, 200, '#ff8fb1'], [160, 230, '#acd8ff'], [128, 260, '#ffe591'], [150, 180, '#cdbaf5']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join('')],
].forEach(([id, n, r, fn]) => add('tree', id, n, r, fn));

// ---------- かべ（そと） ----------
Object.entries(PATTERNS).forEach(([pk, pn], i) => COLORS.forEach(c => add('wall', `${pk}-${c.k}`, `${c.n}の ${pn}かべ`, (i >= 4 ? 2 : 1) + (c.bonus || 0),
  () => `${pattern(`pw-${pk}-${c.k}`, c, pk, 36)}<rect x="250" y="205" width="300" height="196" rx="6" fill="url(#pw-${pk}-${c.k})" stroke="${c.d}" stroke-width="4"/><rect x="250" y="388" width="300" height="12" fill="${c.d}" opacity=".45"/>`, { color: c.k })));

// ---------- やね ----------
const scallops = (c, y = 214, x0 = 236, x1 = 566) => { let s = ''; for (let x = x0; x <= x1; x += 22) s += `<circle cx="${x}" cy="${y}" r="11" fill="${c.d}"/>`; return s; };
colored('roof', [
  ['sankaku', 'さんかくやね', 1, c => `<path d="M226 214 L400 92 L574 214Z" fill="${c.m}" stroke="${c.d}" stroke-width="5" stroke-linejoin="round"/><path d="M300 172 H500 M340 140 H460" stroke="${c.l}" stroke-width="5" stroke-linecap="round"/>${scallops(c)}`],
  ['maru', 'まるやね', 1, c => `<path d="M228 216 C240 60 560 60 572 216Z" fill="${c.m}" stroke="${c.d}" stroke-width="5"/><path d="M290 150 C330 105 470 105 510 150" stroke="${c.l}" stroke-width="6" fill="none" stroke-linecap="round"/>${scallops(c)}`],
  ['cake', 'ケーキやね', 2, c => `<path d="M226 214 L400 96 L574 214Z" fill="${c.m}" stroke="${c.d}" stroke-width="5" stroke-linejoin="round"/><path d="M232 206 Q260 236 280 206 Q300 244 330 206 Q352 236 372 206 Q400 246 428 206 Q448 236 470 206 Q500 244 520 206 Q540 236 568 206 V198 H232Z" fill="#fffafc"/><circle cx="400" cy="86" r="16" fill="#ff5f7e"/><path d="M400 70 q6 -16 18 -18" stroke="#5aa860" stroke-width="3" fill="none"/>` + scatter(16, 21, 300, 120, 200, 70, (x, y, r, i) => `<rect x="${x}" y="${y}" width="9" height="3.5" rx="2" fill="${FLOWER_COLS[i % 5]}" transform="rotate(${r * 180} ${x} ${y})"/>`)],
  ['neko', 'ねこみみやね', 2, c => `<path d="M262 190 L285 105 L340 160Z M538 190 L515 105 L460 160Z" fill="${c.m}" stroke="${c.d}" stroke-width="5" stroke-linejoin="round"/><path d="M280 165 L290 125 L315 152Z M520 165 L510 125 L485 152Z" fill="#ffc2d6"/><path d="M226 214 L400 98 L574 214Z" fill="${c.m}" stroke="${c.d}" stroke-width="5" stroke-linejoin="round"/><circle cx="370" cy="165" r="6" fill="${c.d}"/><circle cx="430" cy="165" r="6" fill="${c.d}"/><path d="M392 182 q8 8 16 0" stroke="${c.d}" stroke-width="4" fill="none" stroke-linecap="round"/>${scallops(c)}`],
  ['ichigo', 'いちごやね', 3, c => `<path d="M230 214 C250 150 340 92 400 92 C460 92 550 150 570 214Z" fill="${c.m}" stroke="${c.d}" stroke-width="5"/>` + scatter(26, 15, 270, 120, 260, 85, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="${c.l}"/>`) + `<path d="M400 96 l-34 -14 l18 -8 l-10 -16 l26 12 l26 -12 l-10 16 l18 8Z" fill="#7cc985" stroke="#55a862" stroke-width="3" stroke-linejoin="round"/>`],
]);

// ---------- ドア ----------
const step = `<rect x="352" y="398" width="96" height="9" rx="4" fill="#f1ddd0"/>`;
colored('door', [
  ['arch', 'アーチのドア', 1, c => `<path d="M365 400 V336 A35 35 0 0 1 435 336 V400Z" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><rect x="378" y="340" width="44" height="50" rx="6" fill="none" stroke="${c.l}" stroke-width="3"/><circle cx="425" cy="366" r="4.5" fill="#ffd24a"/>${step}`],
  ['heart', 'ハートまどの ドア', 1, c => `<rect x="365" y="304" width="70" height="96" rx="12" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><path d="${heartD(400, 334, 12)}" fill="#e6f6ff" stroke="${c.d}" stroke-width="3"/><circle cx="425" cy="366" r="4.5" fill="#ffd24a"/>${step}`],
  ['futa', 'ふたびらドア', 2, c => `<path d="M360 400 V336 A40 40 0 0 1 440 336 V400Z" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><path d="M400 298 V400" stroke="${c.d}" stroke-width="3"/><path d="M372 330 A28 28 0 0 1 428 330" fill="#e6f6ff" stroke="${c.d}" stroke-width="3"/><circle cx="392" cy="366" r="4" fill="#ffd24a"/><circle cx="408" cy="366" r="4" fill="#ffd24a"/>${step}`],
  ['neko', 'ねこの ドア', 2, c => `<path d="M368 318 L372 292 L390 306Z M432 318 L428 292 L410 306Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/><path d="M365 400 V336 A35 35 0 0 1 435 336 V400Z" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><circle cx="388" cy="336" r="4" fill="${c.d}"/><circle cx="412" cy="336" r="4" fill="${c.d}"/><path d="M394 346 q6 6 12 0" stroke="${c.d}" stroke-width="3" fill="none"/><circle cx="425" cy="370" r="4.5" fill="#ffd24a"/>${step}`],
]);

// ---------- まど（そと） ----------
const sill = (x, c) => `<rect x="${x - 36}" y="300" width="72" height="9" rx="4" fill="${c.d}"/>` + [-20, 0, 20].map((d, i) => `<circle cx="${x + d}" cy="296" r="6" fill="${FLOWER_COLS[i]}"/>`).join('');
const twoWin = (fn) => c => [315, 485].map(x => fn(x, c) + sill(x, c)).join('');
const glass = '#e6f6ff';
colored('window', [
  ['maru', 'まるまど', 1, twoWin((x, c) => `<circle cx="${x}" cy="262" r="30" fill="${glass}" stroke="${c.m}" stroke-width="8"/><path d="M${x} 236 V288 M${x - 26} 262 H${x + 26}" stroke="${c.m}" stroke-width="4"/><path d="M${x - 16} 248 q6 -8 14 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`)],
  ['juji', 'しかくまど', 1, twoWin((x, c) => `<rect x="${x - 30}" y="234" width="60" height="58" rx="6" fill="${glass}" stroke="${c.m}" stroke-width="8"/><path d="M${x} 236 V290 M${x - 28} 263 H${x + 28}" stroke="${c.m}" stroke-width="4"/>`)],
  ['heart', 'ハートまど', 2, twoWin((x, c) => `<path d="${heartD(x, 266, 26)}" fill="${glass}" stroke="${c.m}" stroke-width="8" stroke-linejoin="round"/>`)],
  ['hoshi', 'ほしまど', 2, twoWin((x, c) => `<polygon points="${starP(x, 264, 36, 18)}" fill="${glass}" stroke="${c.m}" stroke-width="7" stroke-linejoin="round"/>`)],
]);

// ---------- やねかざり ----------
[
  ['entotsu', 'えんとつ', 1, `<rect x="470" y="104" width="38" height="70" fill="#ee9c9c" stroke="#c86f7a" stroke-width="4"/><rect x="464" y="96" width="50" height="14" rx="4" fill="#f5b5b5" stroke="#c86f7a" stroke-width="4"/>${cloud(480, 70, .45, '#fff')}${cloud(505, 40, .35, '#fff')}`],
  ['ribbon', 'おおきな リボン', 1, bow(400, 98, '#ff9ec0', 1.5)],
  ['hata', 'ハートの はた', 1, `<path d="M400 96 V40" stroke="#b98563" stroke-width="4"/><path d="${heartD(420, 52, 14)}" fill="#ff8fb1"/>`],
  ['hoshi', 'きらきら ほし', 2, `<circle cx="400" cy="78" r="40" fill="url(#g-glow)"/><polygon points="${starP(400, 78, 26)}" fill="url(#g-gold)" stroke="#c9971c" stroke-width="3" stroke-linejoin="round"/>`],
  ['chocho', 'ちょうちょ', 2, `<g transform="translate(500 120)"><ellipse cx="-12" cy="-8" rx="14" ry="11" fill="#cdbaf5"/><ellipse cx="12" cy="-8" rx="14" ry="11" fill="#ffb3c8"/><ellipse cx="-9" cy="9" rx="9" ry="8" fill="#ffb3c8"/><ellipse cx="9" cy="9" rx="9" ry="8" fill="#cdbaf5"/><rect x="-2" y="-14" width="4" height="28" rx="2" fill="#7a5a6a"/></g>`],
  ['kotori', 'ことり', 2, `<g transform="translate(480 132)"><circle r="16" fill="#acd8ff"/><circle cx="12" cy="-10" r="10" fill="#acd8ff"/><circle cx="15" cy="-12" r="2.5" fill="#333"/><path d="M22 -9 l8 2 l-8 3z" fill="#ffc06b"/><path d="M-8 0 q-6 -10 6 -10" fill="#fff"/></g>`],
  ['usagi', 'うさぎの かざみどり', 2, `<path d="M400 96 V36" stroke="#a88" stroke-width="4"/><path d="M386 36 H414 M400 22 V50" stroke="#c9971c" stroke-width="3"/><g transform="translate(400 20)" fill="#fffafc" stroke="#e8789a" stroke-width="2"><ellipse cx="0" cy="0" rx="14" ry="10"/><ellipse cx="-5" cy="-16" rx="4" ry="11"/><ellipse cx="5" cy="-16" rx="4" ry="11"/></g>`],
  ['kanmuri', 'ティアラ', 3, `<path d="M366 98 L372 64 L386 82 L400 56 L414 82 L428 64 L434 98Z" fill="url(#g-gold)" stroke="#c9971c" stroke-width="3" stroke-linejoin="round"/><circle cx="400" cy="80" r="6" fill="#ff8fb1"/><circle cx="378" cy="88" r="4" fill="#acd8ff"/><circle cx="422" cy="88" r="4" fill="#a8e6cf"/>`],
  ['tsuki', 'おつきさま', 3, `<circle cx="520" cy="70" r="44" fill="url(#g-glow)"/><circle cx="520" cy="70" r="26" fill="#fff1a0"/><circle cx="532" cy="62" r="22" fill="#000" opacity="0" /><path d="M520 44 A26 26 0 1 0 546 78 A20 20 0 1 1 520 44Z" fill="#ffe066"/><polygon points="${starP(566, 40, 9)}" fill="#fff1a0"/>`],
  ['niji', 'ミニにじ', 3, ['#ff9eb5', '#ffc48a', '#ffe98a', '#a8e6a0', '#9fd0ff', '#c6a8ff'].map((c, i) => `<path d="M${330 + i * 8} 130 A${70 - i * 8} ${70 - i * 8} 0 0 1 ${470 - i * 8} 130" fill="none" stroke="${c}" stroke-width="8"/>`).join('') + cloud(300, 128, .5) + cloud(445, 128, .5)],
].forEach(([id, n, r, svg]) => add('roofdeco', id, n, r, () => svg));

// ---------- さく ----------
const fence = (c, top) => { let s = `<rect x="0" y="408" width="250" height="8" fill="${c.m}" stroke="${c.d}" stroke-width="2"/><rect x="0" y="430" width="250" height="8" fill="${c.m}" stroke="${c.d}" stroke-width="2"/>`;
  for (let x = 8; x < 250; x += 30) s += top(x, c); return s; };
colored('fence', [
  ['shiro', 'さく', 1, c => fence(c, x => `<path d="M${x} 452 V398 L${x + 9} 386 L${x + 18} 398 V452Z" fill="${c.m}" stroke="${c.d}" stroke-width="2.5" stroke-linejoin="round"/>`)],
  ['heart', 'ハートの さく', 2, c => fence(c, x => `<rect x="${x + 2}" y="400" width="14" height="52" rx="3" fill="${c.m}" stroke="${c.d}" stroke-width="2.5"/><path d="${heartD(x + 9, 394, 9)}" fill="${c.m}" stroke="${c.d}" stroke-width="2.5"/>`)],
]);

// ---------- にわかざり ----------
[
  ['post', 'ポスト', 1, `<rect x="676" y="390" width="8" height="70" fill="#b98563"/><rect x="650" y="350" width="60" height="44" rx="20" fill="#ff8fb1" stroke="#e8638e" stroke-width="4"/><path d="M700 360 v-18 h14 v8 h-10" fill="#ffd24a"/><path d="${heartD(670, 372, 7)}" fill="#fff"/>`],
  ['kadan', 'はなだん', 1, `<rect x="610" y="430" width="160" height="34" rx="8" fill="#d9a47e" stroke="#b07a55" stroke-width="3"/>` + [630, 660, 690, 720, 750].map((x, i) => `<path d="M${x} 432 V408" stroke="#6fbf76" stroke-width="3"/>${flower(x, 404, FLOWER_COLS[i], 7)}`).join('')],
  ['kinoko', 'きのこの いす', 1, `<rect x="672" y="410" width="22" height="50" rx="8" fill="#fff4e6" stroke="#e0c3a6" stroke-width="3"/><path d="M630 414 C630 360 736 360 736 414Z" fill="#ff6f7d" stroke="#d94a5b" stroke-width="3"/><circle cx="660" cy="394" r="7" fill="#fff"/><circle cx="690" cy="380" r="6" fill="#fff"/><circle cx="712" cy="400" r="6" fill="#fff"/>`],
  ['light', 'ガーデンライト', 1, [630, 700, 760].map(x => `<rect x="${x - 3}" y="410" width="6" height="56" fill="#8a7a8a"/><circle cx="${x}" cy="404" r="22" fill="url(#g-glow)"/><circle cx="${x}" cy="404" r="11" fill="#fff6c4" stroke="#c9b37a" stroke-width="3"/>`).join('')],
  ['buranko', 'ブランコ', 2, `<path d="M620 470 L650 300 L680 470 M720 470 L750 300 L780 470 M640 306 H760" stroke="#c49a82" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M682 310 V420 M718 310 V420" stroke="#999" stroke-width="2"/><rect x="674" y="418" width="52" height="10" rx="4" fill="#ff9ec0"/>`],
  ['funsui', 'ふんすい', 2, `<ellipse cx="690" cy="452" rx="84" ry="22" fill="#bfe3ff" stroke="#8fb9dc" stroke-width="4"/><rect x="680" y="380" width="20" height="70" fill="#e8eef5"/><ellipse cx="690" cy="380" rx="36" ry="10" fill="#bfe3ff" stroke="#8fb9dc" stroke-width="3"/><path d="M690 372 C680 330 650 330 640 372 M690 372 C700 330 730 330 740 372 M690 372 V320" stroke="#8fd0ff" stroke-width="4" fill="none" stroke-linecap="round"/>`],
  ['usagi', 'うさぎの ぞう', 2, `<rect x="650" y="440" width="80" height="24" rx="6" fill="#d8d2e0"/><g fill="#efeaf4" stroke="#b9b0c6" stroke-width="3"><ellipse cx="690" cy="410" rx="30" ry="30"/><ellipse cx="690" cy="368" rx="22" ry="20"/><ellipse cx="680" cy="332" rx="7" ry="20"/><ellipse cx="700" cy="332" rx="7" ry="20"/></g><circle cx="683" cy="366" r="3" fill="#8a7a9a"/><circle cx="697" cy="366" r="3" fill="#8a7a9a"/>`],
  ['neko', 'ねこの おうち', 2, `<rect x="640" y="390" width="100" height="74" rx="6" fill="#ffe591" stroke="#d9ac3c" stroke-width="4"/><path d="M630 394 L690 340 L750 394Z" fill="#ff9ec0" stroke="#e8789a" stroke-width="4" stroke-linejoin="round"/><path d="M672 464 V430 A18 18 0 0 1 708 430 V464Z" fill="#7a5a4a"/><circle cx="684" cy="440" r="3" fill="#ffe591"/><circle cx="696" cy="440" r="3" fill="#ffe591"/>`],
  ['ichigo', 'いちごばたけ', 2, `<ellipse cx="690" cy="452" rx="90" ry="20" fill="#a86f4f"/>` + [620, 655, 690, 725, 760].map((x, i) => `<path d="M${x - 14} 440 q14 -26 28 0" fill="#6fbf76"/><path d="M${x} ${448 - (i % 2) * 6} c-9 0 -9 16 0 20 c9 -4 9 -20 0 -20" fill="#ff5f7e"/>`).join('')],
  ['kisha', 'ミニきしゃ', 3, `<path d="M600 472 H790" stroke="#a88" stroke-width="4"/><rect x="606" y="420" width="60" height="44" rx="8" fill="#acd8ff" stroke="#6aa3dc" stroke-width="3"/><rect x="618" y="396" width="34" height="28" rx="4" fill="#ff9ec0"/><rect x="676" y="430" width="50" height="34" rx="6" fill="#ffe591" stroke="#d9ac3c" stroke-width="3"/><rect x="734" y="430" width="50" height="34" rx="6" fill="#a8e6cf" stroke="#58b894" stroke-width="3"/>` + [622, 650, 690, 714, 748, 772].map(x => `<circle cx="${x}" cy="466" r="8" fill="#7a6a7a"/>`).join('') + cloud(590, 380, .4)],
  ['unicorn', 'ユニコーンの もくば', 3, `<path d="M620 462 Q690 492 760 462" stroke="#f3c446" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="650" y="420" width="8" height="40" fill="#fff" stroke="#d9c6e6" stroke-width="2"/><rect x="720" y="420" width="8" height="40" fill="#fff" stroke="#d9c6e6" stroke-width="2"/><ellipse cx="690" cy="412" rx="52" ry="26" fill="#fff" stroke="#d9c6e6" stroke-width="3"/><path d="M728 404 L752 350 L774 362 L750 412Z" fill="#fff" stroke="#d9c6e6" stroke-width="3"/><path d="M760 352 L770 318 L768 356Z" fill="url(#g-gold)"/><path d="M744 356 C724 370 720 390 724 404" stroke="#ff9ec0" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M640 404 C620 410 616 430 624 440" stroke="#c6a8ff" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="760" cy="368" r="3" fill="#555"/>`],
  ['kanransha', 'かんらんしゃ', 3, `<path d="M690 380 L650 470 M690 380 L730 470" stroke="#cdbaf5" stroke-width="7" stroke-linecap="round"/><circle cx="690" cy="380" r="80" fill="none" stroke="#ff9ec0" stroke-width="6"/>` + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = 690 + 80 * Math.cos(a), y = 380 + 80 * Math.sin(a); return `<path d="M690 380 L${x} ${y}" stroke="#ffd0e0" stroke-width="3"/><rect x="${x - 11}" y="${y - 4}" width="22" height="18" rx="6" fill="${FLOWER_COLS[i % 5]}" stroke="#e8789a" stroke-width="2"/>`; }).join('')],
].forEach(([id, n, r, svg]) => add('garden', id, n, r, () => svg));

// ====================== なか ======================
// ---------- かべがみ ----------
Object.entries(PATTERNS).forEach(([pk, pn], i) => COLORS.forEach(c => add('wallpaper', `${pk}-${c.k}`, `${c.n}の ${pn}かべがみ`, (i >= 4 ? 2 : 1) + (c.bonus || 0),
  () => `${pattern(`pp-${pk}-${c.k}`, { ...c, m: c.k === 'yume' || c.k === 'gold' ? c.m : c.l, l: c.k === 'yume' || c.k === 'gold' ? '#fff' : c.m }, pk, 46)}<rect width="800" height="372" fill="url(#pp-${pk}-${c.k})"/><rect y="352" width="800" height="10" fill="#fff" opacity=".85"/>`, { color: c.k })));

// ---------- ゆか ----------
[['plank', 'いたばり', 1], ['check', 'チェックの ゆか', 1], ['tile', 'タイルの ゆか', 1], ['heart', 'ハートの ゆか', 2]].forEach(([pk, pn, r]) => COLORS.forEach(c =>
  add('floor', `${pk}-${c.k}`, `${c.n}の ${pn}`, r + (c.bonus || 0), () => `${pattern(`pf-${pk}-${c.k}`, c, pk, pk === 'plank' ? 80 : 48)}<rect y="362" width="800" height="158" fill="url(#pf-${pk}-${c.k})"/><rect y="362" width="800" height="8" fill="${c.d}" opacity=".5"/>`, { color: c.k })));

// ---------- まど（なか）：そとの そらが 見える ----------
const winIn = env => { const [a, b] = env.glass || ['#9fd4ff', '#eaf6ff'];
  return `<linearGradient id="gl-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="100" y="55" width="140" height="160" rx="10" fill="url(#gl-in)" stroke="#fff" stroke-width="10"/><path d="M170 58 V212 M104 135 H236" stroke="#fff" stroke-width="6"/><rect x="88" y="214" width="164" height="12" rx="5" fill="#fff"/>`; };
const drape = (c, side, tie) => side < 0
  ? `<path d="M78 40 H136 C${tie ? '120 120 130 150 110 160 C120 175 128 200 132 232' : '128 120 138 190 132 232'} H78Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/><path d="M96 50 V${tie ? 150 : 225}" stroke="${c.d}" stroke-width="2" opacity=".4"/>`
  : `<path d="M262 40 H204 C${tie ? '220 120 210 150 230 160 C220 175 212 200 208 232' : '212 120 202 190 208 232'} H262Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/><path d="M244 50 V${tie ? 150 : 225}" stroke="${c.d}" stroke-width="2" opacity=".4"/>`;
colored('curtain', [
  ['futsu', 'カーテン', 1, (c, u, env) => winIn(env) + drape(c, -1) + drape(c, 1) + `<rect x="70" y="32" width="200" height="10" rx="5" fill="${c.d}"/>`],
  ['furiru', 'フリルカーテン', 1, (c, u, env) => winIn(env) + drape(c, -1) + drape(c, 1) + `<path d="M74 40 H266 V64 ${Array.from({ length: 8 }, (_, i) => `Q${254 - i * 24} 80 ${242 - i * 24} 64`).join(' ')} V40Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/>`],
  ['ribbon', 'リボンどめカーテン', 2, (c, u, env) => winIn(env) + drape(c, -1, 1) + drape(c, 1, 1) + bow(116, 160, '#ff9ec0', .7) + bow(224, 160, '#ff9ec0', .7) + `<rect x="70" y="32" width="200" height="10" rx="5" fill="${c.d}"/>`],
]);

// ---------- かべかざり ----------
[
  ['garland', 'ガーランド', 1, `<path d="M290 60 Q370 100 450 60" stroke="#c49a82" stroke-width="2" fill="none"/>` + [305, 330, 355, 380, 405, 430].map((x, i) => { const y = 60 + Math.sin((x - 290) / 160 * Math.PI) * 20; return `<path d="M${x - 10} ${y} L${x + 10} ${y} L${x} ${y + 22}Z" fill="${FLOWER_COLS[i % 5] === '#ffffff' ? '#a8e6cf' : FLOWER_COLS[i % 5]}"/>`; }).join('')],
  ['tokei', 'まるい とけい', 1, `<circle cx="370" cy="110" r="44" fill="#fff" stroke="#ff9ec0" stroke-width="8"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${370 + 34 * Math.sin(a)}" cy="${110 - 34 * Math.cos(a)}" r="${i % 3 ? 2 : 3.5}" fill="#c9a0b8"/>`; }).join('') + `<path d="M370 110 V84 M370 110 L388 118" stroke="#7a5a6a" stroke-width="4" stroke-linecap="round"/>`],
  ['nekoe', 'ねこの え', 1, `<rect x="318" y="58" width="104" height="96" rx="6" fill="#fff8e8" stroke="#d9ac3c" stroke-width="7"/><circle cx="370" cy="112" r="26" fill="#cdbaf5"/><path d="M348 100 L352 76 L366 92Z M392 100 L388 76 L374 92Z" fill="#cdbaf5"/><circle cx="361" cy="110" r="3" fill="#444"/><circle cx="379" cy="110" r="3" fill="#444"/><path d="M366 120 q4 4 8 0" stroke="#444" stroke-width="2" fill="none"/>`],
  ['shashin', 'みんなの しゃしん', 1, `<rect x="318" y="56" width="104" height="100" rx="6" fill="#fff" stroke="#ffb3c8" stroke-width="7"/><rect x="328" y="66" width="84" height="80" fill="#e3f2ff"/><image href="assets/chara/mimika-cheer.png" x="330" y="70" width="44" height="76"/><image href="assets/chara/sumire-quiz.png" x="370" y="74" width="40" height="72"/>`],
  ['jikanwari', 'じかんわり', 1, `<rect x="318" y="54" width="104" height="104" rx="6" fill="#fff" stroke="#acd8ff" stroke-width="5"/>` + Array.from({ length: 16 }, (_, i) => `<rect x="${326 + (i % 4) * 23}" y="${64 + Math.floor(i / 4) * 22}" width="19" height="18" rx="3" fill="${FLOWER_COLS[(i * 3) % 5] === '#ffffff' ? '#a8e6cf' : FLOWER_COLS[(i * 3) % 5]}" opacity=".7"/>`).join('')],
  ['kagami', 'かがみ', 2, `<ellipse cx="370" cy="110" rx="40" ry="54" fill="#eaf6ff" stroke="url(#g-gold)" stroke-width="10"/><path d="M352 86 q8 -14 22 -16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` + bow(370, 52, '#ff9ec0', .8)],
  ['mobile', 'ほしの モビール', 2, `<path d="M330 50 H410 M340 50 V96 M370 50 V120 M400 50 V90" stroke="#c9a0b8" stroke-width="2"/>` + [[340, 106, '#ffe591'], [370, 132, '#ffb3c8'], [400, 100, '#acd8ff']].map(([x, y, c]) => `<polygon points="${starP(x, y, 15)}" fill="${c}"/>`).join('')],
  ['niji', 'にじの かざり', 2, ['#ff9eb5', '#ffc48a', '#ffe98a', '#a8e6a0', '#9fd0ff'].map((c, i) => `<path d="M${310 + i * 8} 150 A${60 - i * 8} ${60 - i * 8} 0 0 1 ${430 - i * 8} 150" fill="none" stroke="${c}" stroke-width="8"/>`).join('') + cloud(296, 150, .45) + cloud(410, 150, .45)],
  ['dryflower', 'ドライフラワー', 2, `<path d="M370 60 L350 160 M370 60 L370 165 M370 60 L392 158" stroke="#9cbf86" stroke-width="3"/>` + [[350, 150, '#ffb3c8'], [372, 160, '#cdbaf5'], [392, 150, '#ffe591'], [360, 130, '#fff'], [384, 128, '#ffb3c8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`).join('') + bow(370, 66, '#ff9ec0', .7)],
  ['stained', 'ステンドグラス', 3, `<circle cx="370" cy="110" r="56" fill="#fff" stroke="#8a6a7a" stroke-width="5"/>` + Array.from({ length: 8 }, (_, i) => { const a0 = i * Math.PI / 4, a1 = a0 + Math.PI / 4; return `<path d="M370 110 L${370 + 52 * Math.cos(a0)} ${110 + 52 * Math.sin(a0)} A52 52 0 0 1 ${370 + 52 * Math.cos(a1)} ${110 + 52 * Math.sin(a1)}Z" fill="${['#ffb3c8', '#cdbaf5', '#a8e6cf', '#ffe591', '#acd8ff', '#ffc8a8', '#ffb3c8', '#cdbaf5'][i]}" stroke="#8a6a7a" stroke-width="3"/>`; }).join('') + `<path d="${heartD(370, 112, 14)}" fill="#ff8fb1" stroke="#8a6a7a" stroke-width="3"/>`],
].forEach(([id, n, r, svg]) => add('walldeco', id, n, r, () => svg));

// ---------- ライト ----------
const cord = (y) => `<path d="M512 0 V${y}" stroke="#a89aa8" stroke-width="3"/>`;
colored('lamp', [
  ['pendant', 'ペンダントライト', 1, c => cord(92) + `<circle cx="512" cy="126" r="46" fill="url(#g-glow)"/><path d="M482 120 C482 92 542 92 542 120Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/><circle cx="512" cy="122" r="9" fill="#fff6c4"/>`],
  ['hoshi', 'ほしの ライト', 2, c => cord(90) + `<circle cx="512" cy="122" r="50" fill="url(#g-glow)"/><polygon points="${starP(512, 122, 32)}" fill="${c.m}" stroke="${c.d}" stroke-width="3" stroke-linejoin="round"/>`],
  ['tsuki', 'つきの ライト', 2, c => cord(84) + `<circle cx="512" cy="124" r="50" fill="url(#g-glow)"/><path d="M512 88 A36 36 0 1 0 548 124 A28 28 0 1 1 512 88Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/>`],
  ['chandelier', 'シャンデリア', 3, c => cord(70) + `<circle cx="512" cy="110" r="60" fill="url(#g-glow)"/><path d="M466 102 Q512 140 558 102" stroke="${c.d}" stroke-width="5" fill="none"/><circle cx="512" cy="82" r="12" fill="${c.m}" stroke="${c.d}" stroke-width="3"/>` + [470, 491, 512, 533, 554].map((x, i) => `<rect x="${x - 4}" y="${92 + (i === 2 ? 22 : 6)}" width="8" height="14" rx="2" fill="#fff"/><path d="M${x} ${88 + (i === 2 ? 22 : 6)} q-4 -6 0 -10 q4 4 0 10" fill="#ffc06b"/><path d="M${x} ${108 + (i === 2 ? 22 : 6)} l-5 8 l5 6 l5 -6z" fill="#e3f2ff" stroke="#acd8ff"/>`).join('')],
]);

// ---------- たな ----------
colored('shelf', [
  ['hondana', 'ほんだな', 1, c => `<rect x="645" y="130" width="135" height="272" rx="8" fill="${c.m}" stroke="${c.d}" stroke-width="5"/>` + [150, 220, 290].map((y, j) => `<rect x="657" y="${y}" width="111" height="60" fill="${c.l}"/>` + Array.from({ length: 7 }, (_, i) => `<rect x="${661 + i * 15}" y="${y + 12 + (i % 3) * 4}" width="12" height="${48 - (i % 3) * 4}" rx="2" fill="${['#ff9ec0', '#acd8ff', '#ffe591', '#a8e6cf', '#cdbaf5', '#ffc8a8', '#ff8fb1'][(i + j) % 7]}"/>`).join('')).join('') + `<rect x="657" y="360" width="111" height="34" fill="${c.l}"/><circle cx="712" cy="377" r="5" fill="${c.d}"/>`],
  ['dresser', 'ドレッサー', 2, c => `<ellipse cx="712" cy="200" rx="48" ry="62" fill="#eaf6ff" stroke="${c.m}" stroke-width="10"/><path d="M690 168 q10 -16 26 -18" stroke="#fff" stroke-width="5" fill="none"/>${bow(712, 138, '#ff9ec0', .7)}<rect x="645" y="268" width="135" height="134" rx="10" fill="${c.m}" stroke="${c.d}" stroke-width="5"/>` + [282, 324, 364].map(y => `<rect x="658" y="${y}" width="109" height="32" rx="6" fill="${c.l}"/><path d="${heartD(712, y + 16, 5)}" fill="${c.d}"/>`).join('') + `<path d="M664 266 h14 v-12 h-14z" fill="#ffb3c8"/><circle cx="752" cy="258" r="9" fill="#cdbaf5"/>`],
  ['closet', 'クローゼット', 1, c => `<rect x="645" y="120" width="135" height="282" rx="10" fill="${c.m}" stroke="${c.d}" stroke-width="5"/><path d="M712 128 V394" stroke="${c.d}" stroke-width="3"/><path d="M645 120 Q712 96 780 120" fill="${c.m}" stroke="${c.d}" stroke-width="5"/>` + [690, 734].map(x => `<path d="${heartD(x, 260, 7)}" fill="#ffd24a"/>`).join('') + `<rect x="660" y="140" width="40" height="100" rx="6" fill="${c.l}"/><rect x="724" y="140" width="40" height="100" rx="6" fill="${c.l}"/>`],
]);

// ---------- ラグ ----------
colored('rug', [
  ['maru', 'まるい ラグ', 1, c => `<ellipse cx="420" cy="440" rx="145" ry="40" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><ellipse cx="420" cy="440" rx="110" ry="28" fill="none" stroke="${c.l}" stroke-width="6" stroke-dasharray="2 10" stroke-linecap="round"/>`],
  ['heart', 'ハートの ラグ', 1, c => `<g transform="translate(420 440) scale(1 .38)"><path d="${heartD(0, 0, 95)}" fill="${c.m}" stroke="${c.d}" stroke-width="8"/></g>`],
  ['kumo', 'くもの ラグ', 2, c => `<g fill="${c.m}" stroke="${c.d}" stroke-width="4">${[[330, 445, 50], [400, 432, 58], [470, 440, 52], [520, 452, 36], [290, 456, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}"/>`).join('')}</g><g fill="${c.m}">${[[330, 445, 46], [400, 432, 54], [470, 440, 48], [520, 452, 32], [290, 456, 26]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}"/>`).join('')}</g>`],
  ['hoshi', 'ほしの ラグ', 2, c => `<g transform="translate(420 440) scale(1 .4)"><polygon points="${starP(0, 0, 140, 70)}" fill="${c.m}" stroke="${c.d}" stroke-width="8" stroke-linejoin="round"/></g>`],
]);

// ---------- ベッド ----------
const blanket = (c, x, y, w) => `<path d="M${x} ${y} H${x + w} V${y + 58} Q${x + w / 2} ${y + 70} ${x} ${y + 58}Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/>` + scatter(7, 31, x + 14, y + 10, w - 28, 40, (px, py) => `<path d="${heartD(px, py, 5)}" fill="${c.l}"/>`);
const bedBase = (c) => `<rect x="40" y="330" width="240" height="64" rx="12" fill="#fff" stroke="#e7d6de" stroke-width="3"/>${blanket(c, 92, 326, 188)}<ellipse cx="72" cy="326" rx="30" ry="16" fill="#fff" stroke="#e7d6de" stroke-width="3"/><rect x="48" y="392" width="12" height="28" rx="4" fill="${c.d}"/><rect x="262" y="392" width="12" height="28" rx="4" fill="${c.d}"/>`;
colored('bed', [
  ['futsu', 'ベッド', 1, c => `<rect x="30" y="250" width="48" height="170" rx="20" fill="${c.m}" stroke="${c.d}" stroke-width="4"/>` + bedBase(c)],
  ['tengai', 'てんがいベッド', 2, c => `<path d="M30 190 Q160 150 290 190 V200 H30Z" fill="${c.m}" stroke="${c.d}" stroke-width="3"/><path d="M34 198 C50 280 40 340 46 400 L70 400 C64 320 80 260 70 198Z M286 198 C270 280 280 340 274 400 L250 400 C256 320 240 260 250 198Z" fill="${c.l}" opacity=".85" stroke="${c.d}" stroke-width="2"/><rect x="30" y="260" width="44" height="160" rx="18" fill="${c.m}" stroke="${c.d}" stroke-width="4"/>` + bedBase(c)],
  ['heart', 'ハートの ベッド', 2, c => `<path d="${heartD(70, 300, 50)}" fill="${c.m}" stroke="${c.d}" stroke-width="4"/>` + bedBase(c)],
  ['kumo', 'くもの ベッド', 3, c => `<g fill="${c.m}" stroke="${c.d}" stroke-width="4">${[[60, 300, 36], [90, 270, 38], [60, 250, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="${c.m}">${[[60, 300, 32], [90, 270, 34], [60, 250, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` + bedBase(c) + `<polygon points="${starP(90, 268, 10)}" fill="#fff6c4"/>`],
]);

// ---------- いす ----------
colored('chair', [
  ['sofa', 'ソファ', 1, c => `<rect x="512" y="320" width="128" height="80" rx="24" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><rect x="508" y="370" width="136" height="50" rx="14" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><rect x="530" y="372" width="92" height="20" rx="8" fill="${c.l}"/><rect x="520" y="418" width="10" height="20" rx="3" fill="${c.d}"/><rect x="622" y="418" width="10" height="20" rx="3" fill="${c.d}"/><path d="${heartD(576, 346, 10)}" fill="${c.l}"/>`],
  ['heart', 'ハートチェア', 2, c => `<path d="${heartD(576, 336, 46)}" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><rect x="530" y="384" width="92" height="26" rx="10" fill="${c.l}" stroke="${c.d}" stroke-width="3"/><path d="M540 410 L534 444 M612 410 L618 444" stroke="${c.d}" stroke-width="6" stroke-linecap="round"/>`],
  ['cushion', 'ビーズクッション', 1, c => `<path d="M520 440 C504 400 520 330 576 330 C632 330 650 400 634 440Z" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><path d="M540 400 Q576 380 614 400" stroke="${c.l}" stroke-width="6" fill="none" stroke-linecap="round"/>`],
]);

// ---------- テーブル ----------
colored('table', [
  ['maru', 'まるテーブル', 1, c => `<path d="M372 352 L380 430 M468 352 L460 430" stroke="${c.d}" stroke-width="7" stroke-linecap="round"/><ellipse cx="420" cy="346" rx="78" ry="18" fill="${c.m}" stroke="${c.d}" stroke-width="4"/>`],
  ['heart', 'ハートテーブル', 2, c => `<path d="M420 354 V428 M396 430 H444" stroke="${c.d}" stroke-width="8" stroke-linecap="round"/><g transform="translate(420 346) scale(1 .3)"><path d="${heartD(0, 0, 60)}" fill="${c.m}" stroke="${c.d}" stroke-width="10"/></g>`],
  ['cake', 'ケーキテーブル', 2, c => `<rect x="354" y="350" width="132" height="76" rx="10" fill="${c.m}" stroke="${c.d}" stroke-width="4"/><path d="M354 372 Q370 392 386 372 Q402 392 418 372 Q434 392 450 372 Q466 392 486 372 V360 H354Z" fill="#fffafc"/><rect x="354" y="398" width="132" height="8" fill="${c.l}"/><ellipse cx="420" cy="348" rx="72" ry="14" fill="#fffafc" stroke="${c.d}" stroke-width="3"/>`],
]);

// ---------- こもの（テーブルの うえ） ----------
[
  ['cake', 'いちごケーキ', 1, `<rect x="394" y="312" width="52" height="30" rx="6" fill="#fffafc" stroke="#f0c4d2" stroke-width="2"/><rect x="394" y="322" width="52" height="6" fill="#ffb3c8"/><circle cx="420" cy="306" r="8" fill="#ff5f7e"/>`],
  ['tea', 'ティーセット', 1, `<path d="M388 314 h34 v18 a17 14 0 0 1 -34 0z" fill="#fff" stroke="#cdbaf5" stroke-width="3"/><path d="M422 318 a8 8 0 0 1 0 14" stroke="#cdbaf5" stroke-width="3" fill="none"/><ellipse cx="452" cy="340" rx="14" ry="4" fill="#fff" stroke="#cdbaf5" stroke-width="2"/><path d="M444 330 h16 v6 a8 6 0 0 1 -16 0z" fill="#fff" stroke="#cdbaf5" stroke-width="2"/><path d="M398 304 q4 -8 0 -14 M410 304 q4 -8 0 -14" stroke="#ddd" stroke-width="2" fill="none"/>`],
  ['plant', 'はちうえ', 1, `<path d="M404 314 h32 l-5 30 h-22z" fill="#ffc8a8" stroke="#e08b62" stroke-width="3"/><circle cx="420" cy="296" r="14" fill="#8fd694"/><circle cx="406" cy="304" r="10" fill="#a6e0a8"/><circle cx="434" cy="304" r="10" fill="#a6e0a8"/>${flower(420, 288, '#ff9ec0', 4)}`],
  ['book', 'ほんと ペン', 1, `<rect x="392" y="326" width="56" height="14" rx="2" fill="#acd8ff"/><rect x="396" y="314" width="50" height="12" rx="2" fill="#ffb3c8"/><path d="M452 300 l-10 40" stroke="#ffe591" stroke-width="6" stroke-linecap="round"/>`],
  ['candle', 'キャンドル', 1, `<circle cx="420" cy="306" r="20" fill="url(#g-glow)"/><rect x="410" y="314" width="20" height="28" rx="4" fill="#fff" stroke="#f0c4d2" stroke-width="2"/><path d="M420 312 q-6 -8 0 -16 q6 8 0 16" fill="#ffc06b"/>`],
  ['cookie', 'クッキー', 1, `<ellipse cx="420" cy="340" rx="34" ry="7" fill="#fff" stroke="#e7d6de" stroke-width="2"/>` + [[404, 330], [422, 326], [440, 332]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#e7b57a" stroke="#c98d4f" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#7a4a32"/>`).join('')],
  ['kuma', 'くまの ぬいぐるみ', 2, `<g fill="#d9a47e" stroke="#b07a55" stroke-width="2"><circle cx="404" cy="290" r="8"/><circle cx="436" cy="290" r="8"/><ellipse cx="420" cy="328" rx="20" ry="16"/><circle cx="420" cy="302" r="17"/></g><ellipse cx="420" cy="308" rx="7" ry="5" fill="#f3dccb"/><circle cx="414" cy="298" r="2.5" fill="#333"/><circle cx="426" cy="298" r="2.5" fill="#333"/>${bow(420, 318, '#ff9ec0', .45)}`],
  ['usagi', 'うさぎの ぬいぐるみ', 2, `<g fill="#fffafc" stroke="#e8789a" stroke-width="2"><ellipse cx="412" cy="276" rx="5" ry="16"/><ellipse cx="428" cy="276" rx="5" ry="16"/><ellipse cx="420" cy="328" rx="18" ry="15"/><circle cx="420" cy="302" r="15"/></g><circle cx="415" cy="300" r="2" fill="#333"/><circle cx="425" cy="300" r="2" fill="#333"/><circle cx="420" cy="306" r="2" fill="#ff8fb1"/>`],
  ['kingyo', 'きんぎょばち', 2, `<path d="M396 300 C380 330 400 344 420 344 C440 344 460 330 444 300Z" fill="#e3f2ff" stroke="#acd8ff" stroke-width="3"/><path d="M410 324 c8 -8 16 -4 18 0 c-2 4 -10 8 -18 0z M428 324 l8 -6 v12z" fill="#ff8a6b"/><ellipse cx="420" cy="300" rx="25" ry="5" fill="none" stroke="#acd8ff" stroke-width="3"/>`],
  ['orgel', 'オルゴール', 3, `<rect x="396" y="314" width="48" height="28" rx="5" fill="url(#g-gold)" stroke="#c9971c" stroke-width="2"/><path d="M398 314 l6 -18 h32 l6 18z" fill="#ffb3c8" stroke="#e8789a" stroke-width="2"/><g transform="translate(420 284)"><ellipse rx="6" ry="9" fill="#fff"/><path d="M-10 6 q10 -6 20 0 l-10 8z" fill="#ffb3c8"/></g><text x="452" y="300" font-size="14" fill="#c18ad8">♪</text>`],
  ['jewel', 'ほうせきばこ', 3, `<rect x="398" y="318" width="44" height="24" rx="4" fill="#cdbaf5" stroke="#9a82d6" stroke-width="2"/><path d="M398 318 q22 -22 44 0" fill="#e5d9ff" stroke="#9a82d6" stroke-width="2"/><polygon points="420,296 430,306 420,316 410,306" fill="#acd8ff" stroke="#6aa3dc"/><circle cx="406" cy="314" r="4" fill="#ff8fb1"/><circle cx="434" cy="314" r="4" fill="#a8e6cf"/>`],
  ['stick', 'まほうの ステッキ', 3, `<path d="M400 342 L432 290" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M400 342 L432 290" stroke="#ffb3c8" stroke-width="6" stroke-dasharray="4 6"/><polygon points="${starP(436, 284, 16)}" fill="url(#g-gold)" stroke="#c9971c" stroke-width="2"/><circle cx="452" cy="268" r="3" fill="#fff6c4"/><circle cx="416" cy="276" r="2" fill="#fff6c4"/>`],
].forEach(([id, n, r, svg]) => add('item', id, n, r, () => svg));

// =========================================================
export const itemById = Object.fromEntries(ITEMS.map(i => [i.id, i]));
export const DEFAULT_HOUSE = {
  out: { sky: 'sky-hare', tree: 'tree-sakura', ground: 'ground-shibafu', wall: 'wall-muji-milk', roof: 'roof-sankaku-pink', door: 'door-arch-lav', window: 'window-maru-pink', roofdeco: null, fence: null, garden: null },
  in: { wallpaper: 'wallpaper-stripe-pink', floor: 'floor-plank-choco', curtain: 'curtain-futsu-lav', walldeco: 'walldeco-shashin', lamp: null, shelf: 'shelf-hondana-milk', rug: null, bed: 'bed-futsu-pink', chair: 'chair-sofa-lav', table: 'table-maru-milk', item: null },
};
export const STARTER = [...Object.values(DEFAULT_HOUSE.out), ...Object.values(DEFAULT_HOUSE.in)].filter(Boolean);
export const RARITY = { 1: { n: 'ノーマル', s: '★' }, 2: { n: 'レア', s: '★★' }, 3: { n: 'スーパーレア', s: '★★★' } };

// ---- 描画 ----
const ORDER = { out: ['sky', 'tree', 'ground', 'fence', 'wall', 'roof', 'roofdeco', 'door', 'window', '@chara', 'garden'],
                in: ['wallpaper', 'floor', 'curtain', 'walldeco', 'shelf', 'rug', 'bed', 'lamp', 'table', 'item', 'chair', '@chara'] };
const CHARA = {
  out: `<image href="assets/chara/mimika-wave.png" x="40" y="300" width="110" height="205" preserveAspectRatio="xMidYMax meet"/><image href="assets/chara/sumire-hop.png" x="150" y="330" width="110" height="175" preserveAspectRatio="xMidYMax meet"/>`,
  in: `<image href="assets/chara/mimika-cheer.png" x="250" y="300" width="100" height="195" preserveAspectRatio="xMidYMax meet"/><image href="assets/chara/sumire-quiz.png" x="470" y="335" width="100" height="165" preserveAspectRatio="xMidYMax meet"/>`,
};
const envOf = house => ({ glass: SKY_GLASS[house.out.sky] });

export function sceneSVG(area, house, { chara = true, cls = '' } = {}) {
  const env = envOf(house);
  const body = ORDER[area].map(s => s === '@chara' ? (chara ? CHARA[area] : '') : (house[area][s] && itemById[house[area][s]] ? itemById[house[area][s]].draw(env) : '')).join('');
  const bg = area === 'in' ? '<rect width="800" height="520" fill="#fff3f7"/>' : '<rect width="800" height="520" fill="#dff1ff"/>';
  return `<svg class="${cls}" viewBox="0 0 800 520" role="img" aria-label="${area === 'out' ? 'おうちの そと' : 'おうちの なか'}">${DEFS}${bg}${body}</svg>`;
}
export function thumbSVG(item, house) {
  const s = slotById[item.slot], [x, y, w, h] = s.box;
  return `<svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${s.bg || '#fff7fa'}"/>${item.draw(envOf(house))}</svg>`;
}
