// 漢字データの読み込み（学年ごとJSON）
export const GRADES = [1, 2, 3, 4, 5, 6];
let cache = null;

export async function loadAll() {
  if (cache) return cache;
  const lists = await Promise.all(GRADES.map(g =>
    fetch(`data/kanji/g${g}.json`).then(r => r.json()).then(j => j.kanji)));
  cache = lists.flat();
  return cache;
}
export async function getKanji(ch) {
  return (await loadAll()).find(k => k.kanji === ch);
}

// 読みの表示用テキスト（例：「まな（ぶ）」）
export const kunText = k => k.okuri ? `${k.r}（${k.okuri}）` : k.r;

// 「{漢字|よみ}」記法 → <ruby>
export function rubyHTML(s) {
  return escapeHTML(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
}
export function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 同じ学年の まえ・つぎ の漢字（配当表の順）
export async function neighbors(ch) {
  const all = (await loadAll());
  const k = all.find(x => x.kanji === ch);
  const same = all.filter(x => x.grade === k.grade);
  const i = same.indexOf(k);
  return { prev: same[i - 1], next: same[i + 1], index: i + 1, total: same.length };
}

// ---- 関連する漢字（似ている字・同じ読み・同じ部首） ----
let simCache = null;
export async function loadSimilar() {
  if (!simCache) simCache = fetch('data/kanji/similar.json').then(r => r.json()).then(j => j.groups).catch(() => []);
  return simCache;
}
export const fullKun = o => o.r + (o.okuri || '');
const byGrade = (base) => (a, b) =>
  (Math.abs(a.grade - base) - Math.abs(b.grade - base)) || a.grade - b.grade || a.strokes - b.strokes;

export async function related(ch) {
  const all = await loadAll(), groups = await loadSimilar();
  const k = all.find(x => x.kanji === ch);
  const find = c => all.find(x => x.kanji === c);

  // 1) 形が似ている（手作りグループ。見分けかたのポイントつき）
  const similar = groups.filter(g => g.chars.includes(ch)).map(g => ({
    hint: g.hint, items: [...g.chars].filter(c => c !== ch).map(find).filter(Boolean),
  }));

  // 2) 同じ訓読み（同訓異字：あつい＝暑い・熱い・厚い など）
  const sameKun = k.kun.map(o => ({
    reading: o.okuri ? `${o.r}（${o.okuri}）` : o.r,
    key: fullKun(o),
    items: all.filter(x => x !== k && x.kun.some(y => fullKun(y) === fullKun(o))).sort(byGrade(k.grade)),
  })).filter(g => g.items.length);

  // 3) 同じ音読み（同音：たくさんあるので 学年が近い順）
  const sameOn = k.on.filter(o => !o.special).map(o => ({
    reading: o.r, key: o.r,
    items: all.filter(x => x !== k && x.on.some(y => y.r === o.r)).sort(byGrade(k.grade)),
  })).filter(g => g.items.length);

  // 4) 同じ部首
  const sameRadical = all.filter(x => x !== k && x.radical.char === k.radical.char).sort(byGrade(k.grade));

  return { similar, sameKun, sameOn, sameRadical };
}
