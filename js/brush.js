// =========================================================
// 筆モード：うごきの はやさ・ペンの ひつあつ から 線の ふとさを きめ、
// 「とめ（ゆっくり止める）」「はね（さいごに くいっと 向きをかえる）」
// 「はらい（スーッと ぬける）」を 筆らしく 描く
// 座標は canvas の px。t はミリ秒、p は ひつあつ（0〜1、指・マウスは 0.5）
// =========================================================
const INK = '#1f1a1c';

export class BrushStroke {
  constructor(base) { this.base = base; this.pts = []; this.tail = []; this.end = null; }
  push(x, y, t, p, pointerType) {
    const prev = this.pts[this.pts.length - 1];
    const pres = pointerType === 'pen' && p > 0 ? .45 + p * .9 : 1;
    if (!prev) { this.pts.push({ x, y, t, w: this.base * 1.08 * pres, v: 0 }); return; }   // いりこみ（はじめは しっかり）
    const d = Math.hypot(x - prev.x, y - prev.y), dt = Math.max(1, t - prev.t);
    if (d < 1.5) return;
    const v = d / dt;                                                 // px/ms
    const vs = prev.v * .6 + v * .4;
    const target = this.base * Math.max(.38, Math.min(1.12, 1.12 - vs * .32)) * pres;
    this.pts.push({ x, y, t, w: prev.w * .72 + target * .28, v: vs });
  }
  // ペンを はなした とき：さいごの うごきで おわりかたを きめる
  //  はね … さいごに くいっと 向きを かえて ぬく
  //  はらい … スーッと はやいまま ぬく
  //  とめ … ゆっくりに なって／とまってから はなす
  finish(t) {
    const P = this.pts, n = P.length;
    this.idle = n ? t - P[n - 1].t : 0;
    if (n < 3) { this.end = 'tome'; return; }
    const last = P[n - 1];
    let total = 0; for (let i = 1; i < n; i++) total += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
    // さいごの 短い ぶぶん（flick）と その まえ（body）の 向きを くらべる
    let acc = 0, k = n - 1;
    while (k > 1 && acc < Math.max(this.base * .7, total * .12)) { acc += Math.hypot(P[k].x - P[k - 1].x, P[k].y - P[k - 1].y); k--; }
    const fx = last.x - P[k].x, fy = last.y - P[k].y;
    const b0 = P[Math.max(0, Math.floor(k * .55))], bx = P[k].x - b0.x, by = P[k].y - b0.y;
    const cos = (fx * bx + fy * by) / ((Math.hypot(fx, fy) * Math.hypot(bx, by)) || 1);
    const turn = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
    const mid = P[Math.floor(n * .55)], vEnd = last.v, vMid = Math.max(mid.v, .05);
    const stopped = this.idle > 110;
    if (!stopped && turn > 55 && Math.hypot(fx, fy) > this.base * .35 && Math.hypot(bx, by) > this.base) this.end = 'hane';
    else if (!stopped && vEnd >= vMid * .55 && vEnd >= .25) this.end = 'harai';
    else this.end = 'tome';
    // 筆あとの しっぽ
    const kk = Math.max(1, n - 4), dx = last.x - P[kk].x, dy = last.y - P[kk].y, len = Math.hypot(dx, dy) || 1;
    if (this.end === 'tome') { this.tail = [{ x: last.x + dx / len * 2, y: last.y + dy / len * 2, w: last.w * 1.06 }]; return; }
    const L = this.end === 'hane' ? Math.min(this.base * 1.2, 8 + vEnd * 14) : Math.min(this.base * 2.4, 10 + vEnd * 26), steps = 8;
    for (let i = 1; i <= steps; i++) {
      const r = i / steps;
      this.tail.push({ x: last.x + dx / len * L * r, y: last.y + dy / len * L * r, w: last.w * (1 - r) ** 1.4 + .6 });
    }
  }
  draw(ctx, color = INK) {
    const all = this.pts.concat(this.tail);
    if (!all.length) return;
    ctx.fillStyle = color;
    ctx.globalAlpha = .96;
    const dot = (x, y, w) => { ctx.beginPath(); ctx.arc(x, y, w / 2, 0, Math.PI * 2); ctx.fill(); };
    dot(all[0].x, all[0].y, all[0].w);
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1], b = all[i], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / 1.2));
      for (let j = 1; j <= n; j++) { const r = j / n; dot(a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r, a.w + (b.w - a.w) * r); }
    }
    ctx.globalAlpha = 1;
  }
}

// ---- おわりかた（採点用）：筆の うごきから きまった 結果を つかう ----
export const judgeEnding = (pts, brushEnd) => brushEnd || 'tome';
export const ENDING_LABEL = { tome: 'とめ', hane: 'はね', harai: 'はらい' };
