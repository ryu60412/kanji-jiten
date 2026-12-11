// =========================================================
// 筆モード v0.5：本物の 筆に ちかい 書きあじ
//  ・線は「リボン（ふちどり多角形）」で描画 → なめらかで くっきり
//  ・起筆（打ちこみ）… 書きはじめに 左上から ななめに 筆を おろした かたち
//  ・送筆 … はやいと 細く、ゆっくりだと 太く。ペンは 筆圧も 反映
//  ・終筆 … とめ（おさえて 丸く）／はね（くいっと 短く とがる）／はらい（長く ぬけて かすれる）
//  ・墨の にじみ（ふちを ほんのり ぼかす）と、はらいの かすれ
// 座標は canvas の px。t はミリ秒、p は ひつあつ（0〜1）
// =========================================================
export const INK = '#1b1517';
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class BrushStroke {
  constructor(base, size) {
    this.base = base;            // 標準の 太さ（px）
    this.k = 600 / size;         // 速さを 600px キャンバス相当に そろえる
    this.size = size;
    this.raw = [];               // {x,y,t,w,v}
    this.end = null;             // 'tome' | 'hane' | 'harai'
    this.tail = [];
    this.seed = (Math.random() * 1e9) | 0;
    this.cache = null; this.cacheKey = '';
  }
  push(x, y, t, p, pointerType) {
    const prev = this.raw[this.raw.length - 1];
    const pres = pointerType === 'pen' && p > 0 ? .5 + p * .85 : 1;
    if (!prev) { this.raw.push({ x, y, t, w: this.base * .95 * pres, v: 0, d: 0 }); this.dirty = true; return; }
    const dist = Math.hypot(x - prev.x, y - prev.y);
    if (dist < this.base * .06) return;
    const dt = Math.max(4, t - prev.t);
    const v = prev.v * .7 + (dist / dt) * this.k * .3;
    const target = this.base * clamp(1.18 - v * .34, .4, 1.18) * pres;
    const d = prev.d + dist;
    // 起筆：はじめの すこしは いったん 細くなってから ふくらむ（筆が しなる かんじ）
    const entry = d < this.base * 1.1 ? .78 + .22 * (d / (this.base * 1.1)) : 1;
    this.raw.push({ x, y, t, w: (prev.w * .72 + target * .28) * entry, v, d });
    this.dirty = true;
  }
  finish(t) {
    const P = this.raw, n = P.length;
    this.idle = n ? t - P[n - 1].t : 0;
    if (n < 3) { this.end = 'tome'; this.dirty = true; return; }
    const last = P[n - 1];
    const total = last.d;
    let acc = 0, k = n - 1;
    while (k > 1 && acc < Math.max(this.base * .7, total * .12)) { acc += Math.hypot(P[k].x - P[k - 1].x, P[k].y - P[k - 1].y); k--; }
    const fx = last.x - P[k].x, fy = last.y - P[k].y;
    const b0 = P[Math.max(0, Math.floor(k * .55))], bx = P[k].x - b0.x, by = P[k].y - b0.y;
    const cos = (fx * bx + fy * by) / ((Math.hypot(fx, fy) * Math.hypot(bx, by)) || 1);
    const turn = Math.acos(clamp(cos, -1, 1)) * 180 / Math.PI;
    const mid = P[Math.floor(n * .55)], vEnd = last.v, vMid = Math.max(mid.v, .05);
    const stopped = this.idle > 110;
    if (!stopped && turn > 55 && Math.hypot(fx, fy) > this.base * .35 && Math.hypot(bx, by) > this.base) this.end = 'hane';
    else if (!stopped && vEnd >= vMid * .55 && vEnd >= .25) this.end = 'harai';
    else this.end = 'tome';
    // しっぽ（はね・はらい）：最後の 向きに ぬけていく
    const kk = Math.max(0, n - 4), dx = last.x - P[kk].x, dy = last.y - P[kk].y, len = Math.hypot(dx, dy) || 1;
    this.dir = [dx / len, dy / len];
    this.tail = [];
    if (this.end !== 'tome') {
      const L = this.end === 'hane' ? clamp(this.base * .5 + vEnd * 10, this.base * .5, this.base * 1.1) : clamp(this.base * .8 + vEnd * 24, this.base, this.base * 2.6);
      const steps = 12;
      for (let i = 1; i <= steps; i++) {
        const r = i / steps;
        this.tail.push({ x: last.x + dx / len * L * r, y: last.y + dy / len * L * r, w: last.w * Math.pow(1 - r, this.end === 'hane' ? 1.1 : 1.6) + .4 });
      }
    }
    this.dirty = true;
  }

  // ---- 中心線を なめらかに（Chaikin ＋ 等間隔） ----
  centerline() {
    let pts = this.raw.map(p => ({ x: p.x, y: p.y, w: p.w }));
    if (pts.length > 2) {
      for (let it = 0; it < 2; it++) {
        const out = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          out.push({ x: a.x * .75 + b.x * .25, y: a.y * .75 + b.y * .25, w: a.w * .75 + b.w * .25 }, { x: a.x * .25 + b.x * .75, y: a.y * .25 + b.y * .75, w: a.w * .25 + b.w * .75 });
        }
        out.push(pts[pts.length - 1]);
        pts = out;
      }
    }
    // 長さに そった 太さの 変化
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const T = cum[cum.length - 1] || 1, b = this.base;
    pts.forEach((p, i) => {
      const t = cum[i] / T;
      if (T > b * 3) p.w *= .9 + .1 * Math.pow(Math.abs(2 * t - 1), 1.5);           // 送筆は すこし 細く
      const rest = T - cum[i];                                                       // おわりまでの のこり
      if (this.end === 'harai' && rest < b * 2.2) p.w *= .4 + .6 * Math.pow(rest / (b * 2.2), .8);
      if (this.end === 'hane' && rest < b * .9) p.w *= .45 + .55 * (rest / (b * .9));
    });
    return pts.concat(this.tail.map(p => ({ ...p, w: p.w * (this.end === 'harai' ? .4 : .45) })));
  }

  render(color) {
    const size = this.size;
    if (!this.cache) { this.cache = document.createElement('canvas'); this.cache.width = this.cache.height = size; }
    const c = this.cache.getContext('2d');
    c.clearRect(0, 0, size, size);
    const pts = this.centerline();
    if (!pts.length) return;
    const rand = mulberry(this.seed);
    pts.forEach(p => { p.w *= 1 + (rand() - .5) * .04; });
    const s = this.base, p0 = pts[0], pe = pts[pts.length - 1];
    // ---- 本体・起筆・終筆の かたち ----
    const parts = [];
    let path = new Path2D(); parts.push(path);
    const circle = (x, y, r) => { const q = new Path2D(); q.arc(x, y, r, 0, Math.PI * 2); parts.push(q); };
    const ellipse = (x, y, rx, ry, rot) => { const q = new Path2D(); q.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); parts.push(q); };
    if (pts.length > 1) {
      const L = [], R = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        let nx = -(b.y - a.y), ny = b.x - a.x; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        const h = pts[i].w / 2;
        L.push([pts[i].x + nx * h, pts[i].y + ny * h]); R.push([pts[i].x - nx * h, pts[i].y - ny * h]);
      }
      path.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < L.length - 1; i++) path.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2);
      path.lineTo(L[L.length - 1][0], L[L.length - 1][1]);
      path.lineTo(R[R.length - 1][0], R[R.length - 1][1]);
      for (let i = R.length - 2; i > 0; i--) path.quadraticCurveTo(R[i][0], R[i][1], (R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2);
      path.lineTo(R[0][0], R[0][1]); path.closePath();
    }
    circle(p0.x, p0.y, p0.w / 2);
    // 起筆：左上から 45° に 打ちこむ
    ellipse(p0.x - s * .14, p0.y - s * .16, s * .58, s * .4, Math.PI / 4);
    if (this.end !== 'hane' && this.end !== 'harai') {
      circle(pe.x, pe.y, pe.w / 2);
      if (this.end === 'tome') { const d = this.dir || [0, 0]; ellipse(pe.x + d[0] * s * .06 + s * .08, pe.y + d[1] * s * .06 + s * .09, pe.w * .55, pe.w * .43, Math.PI / 4); }
    }
    c.fillStyle = color;
    c.shadowColor = color === INK ? 'rgba(30,15,20,.45)' : 'rgba(0,0,0,0)';
    c.shadowBlur = s * .07;
    parts.forEach(q => c.fill(q));               // 同じ色を かさねて ぬるので つなぎめは 見えない
    c.shadowBlur = 0;
    // 墨の こさの ムラ（ほんのり）
    c.save();
    c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(p0.x, p0.y, pe.x, pe.y);
    g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.5, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(0,0,0,.10)');
    c.fillStyle = g; c.fillRect(0, 0, size, size);
    c.restore();

    // かすれ：はらいの おわりに、筆の 毛すじが のこる
    if (this.end === 'harai') {
      const n = pts.length, from = Math.max(0, Math.floor(n * .62));
      const seg = pts.slice(from);
      c.save(); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round';
      const strands = 5;
      for (let k = 0; k < strands; k++) {
        const off = -.36 + (.72 * (k + .5) / strands) + (rand() - .5) * .08;
        const start = Math.floor(seg.length * (.15 + rand() * .45));
        c.lineWidth = Math.max(.8, s * (.02 + rand() * .025));
        c.globalAlpha = .55 + rand() * .4;
        c.beginPath();
        for (let i = start; i < seg.length; i++) {
          const a = seg[Math.max(0, i - 1)], b = seg[Math.min(seg.length - 1, i + 1)], p = seg[i];
          let nx = -(b.y - a.y), ny = b.x - a.x; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
          const x = p.x + nx * p.w * off, y = p.y + ny * p.w * off;
          i === start ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      }
      c.restore();
    }
  }
  dot(c, x, y, w) { c.beginPath(); c.arc(x, y, w / 2, 0, Math.PI * 2); c.fill(); }

  draw(ctx, color = INK) {
    const key = color + '|' + this.raw.length + '|' + this.end;
    if (this.dirty || key !== this.cacheKey) { this.render(color); this.cacheKey = key; this.dirty = false; }
    if (this.cache) ctx.drawImage(this.cache, 0, 0);
  }
}

// ---- おわりかた（採点用）：筆の うごきから きまった 結果を つかう ----
export const judgeEnding = (pts, brushEnd) => brushEnd || 'tome';
export const ENDING_LABEL = { tome: 'とめ', hane: 'はね', harai: 'はらい' };
