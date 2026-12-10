// =========================================================
// 書き取り採点エンジン（ルールベース・端末内で完結）
//   入力: user = [[ [x,y], ... ], ...]  （0〜109 座標に正規化済みの各画）
//         ref  = KanjiVG を等間隔サンプリングした各画の点列
//   評価: ①画数 ②書き順 ③筆の向き ④形（各画の位置・長さ・曲がり） ⑤全体バランス
// =========================================================
const N = 24;

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function resample(pts, n = N) {
  if (pts.length === 1) return Array(n).fill(pts[0]);
  const L = pts.slice(1).reduce((s, p, i) => s + dist(p, pts[i]), 0);
  if (L === 0) return Array(n).fill(pts[0]);
  const step = L / (n - 1), out = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length && out.length < n; i++) {
    let a = pts[i - 1], b = pts[i], d = dist(a, b);
    while (acc + d >= step && out.length < n) {
      const t = (step - acc) / d;
      const q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
      out.push(q); a = q; d = dist(a, b); acc = 0;
    }
    acc += d;
  }
  while (out.length < n) out.push(pts[pts.length - 1]);
  return out;
}

const meanDist = (a, b) => a.reduce((s, p, i) => s + dist(p, b[i]), 0) / a.length;

function bbox(strokes) {
  const all = strokes.flat();
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x0, y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

// 全体の位置・大きさのズレを補正（子どもが少しズレて書いても形で評価）
function align(user, ref) {
  const bu = bbox(user), br = bbox(ref);
  const su = Math.max(bu.w, bu.h, 1), sr = Math.max(br.w, br.h, 1);
  const k = sr / su;
  return {
    strokes: user.map(s => s.map(([x, y]) => [(x - bu.cx) * k + br.cx, (y - bu.cy) * k + br.cy])),
    balance: { sizeRatio: su / sr, offset: Math.hypot(bu.cx - br.cx, bu.cy - br.cy) },
  };
}

export function score(userRaw, refPts) {
  const fb = [];
  const ref = refPts.map(s => resample(s));
  const userR = userRaw.filter(s => s.length > 0).map(s => resample(s));
  if (!userR.length) return { total: 0, rank: 'がんばろう', feedback: [{ t: 'まだ なにも かいてないよ', c: 'warn' }], strokes: [] };

  // ① 画数
  const nU = userR.length, nR = ref.length;
  const countOK = nU === nR;
  if (!countOK) fb.push({ t: `画数が ちがうよ（${nU}画 → ただしくは ${nR}画）`, c: 'ng' });

  const { strokes: user, balance } = align(userR, ref);
  const per = [];
  let orderErr = 0, dirErr = 0;

  for (let i = 0; i < Math.min(nU, nR); i++) {
    const u = user[i];
    const dSame = meanDist(u, ref[i]);
    const dRev = meanDist(u, [...ref[i]].reverse());
    // ② 書き順：ほかの画にずっと近ければ順番ちがい
    let best = i, bestD = Math.min(dSame, dRev);
    ref.forEach((r, j) => {
      const d = Math.min(meanDist(u, r), meanDist(u, [...r].reverse()));
      if (d < bestD) { best = j; bestD = d; }
    });
    const wrongOrder = best !== i && bestD < Math.min(dSame, dRev) * 0.6;
    // ③ 向き（はじまりと おわりが逆）
    const reversed = !wrongOrder && dRev < dSame * 0.7;
    // ④ 形（mean距離 → 点数。109座標で 6 以内はほぼ満点）
    const d = wrongOrder ? bestD : Math.min(dSame, dRev);
    const shape = Math.max(0, Math.min(100, 100 - (d - 6) * 4));
    if (wrongOrder) { orderErr++; fb.push({ t: `${i + 1}画目に ${best + 1}画目を かいたかも？ 書き順を たしかめよう`, c: 'ng' }); }
    if (reversed) { dirErr++; fb.push({ t: `${i + 1}画目は 書くむきが はんたいかも`, c: 'warn' }); }
    per.push({ index: i, shape, wrongOrder, reversed });
  }

  let total = per.reduce((s, p) => s + p.shape, 0) / Math.max(nR, 1);
  total -= orderErr * 15 + dirErr * 8;
  // ⑤ バランス（マスに対して小さすぎ・大きすぎ・かたより）
  if (balance.sizeRatio < 0.6) { fb.push({ t: 'もうすこし 大きく かいてみよう', c: 'warn' }); total -= 5; }
  if (balance.sizeRatio > 1.35) { fb.push({ t: 'マスから はみださないように', c: 'warn' }); total -= 5; }
  if (balance.offset > 18) { fb.push({ t: 'マスの まんなかに かこう', c: 'warn' }); total -= 5; }
  if (!countOK) total = Math.min(total, 40);
  total = Math.round(Math.max(0, Math.min(100, total)));

  const rank = total >= 90 ? 'はなまる' : total >= 75 ? 'よくできました' : total >= 55 ? 'もうすこし' : 'がんばろう';
  if (!fb.length) fb.push({ t: '書き順も むきも ばっちり！', c: 'ok' });
  return { total, rank, feedback: fb, strokes: per };
}
