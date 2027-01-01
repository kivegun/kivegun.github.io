/* Mạng RNN và LSTM một lớp, lan truyền ngược qua thời gian (BPTT), cập nhật bằng Adam.
   Đầu vào mỗi bước một số, đầu ra một số ở bước cuối. Dùng được trong trình duyệt và Node. */
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.HoiQuy = f(); })(this, function () {
  "use strict";
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), sig = (x) => 1 / (1 + Math.exp(-x));
  /* G = số nhóm trọng số: RNN có 1, LSTM có 4 (quên, vào, ứng viên, ra). Mỗi nhóm: H hàng, mỗi hàng H trọng số nối h, 1 nối x, 1 bias */
  class Mang {
    constructor(loai, H, hg) {
      this.loai = loai; this.H = H; const G = (this.G = loai === "lstm" ? 4 : 1), R = H + 2; this.R = R; this.n = G * H * R + H + 1;
      const r = rng(hg || 1), w = (this.w = new Float64Array(this.n)), s = Math.sqrt(1 / (H + 1));
      for (let g = 0; g < G; g++) for (let i = 0; i < H; i++) { for (let j = 0; j <= H; j++) w[(g * H + i) * R + j] = gauss(r) * s; if (loai === "lstm" && g === 0) w[i * R + H + 1] = 1; }
      for (let i = 0; i < H; i++) w[G * H * R + i] = gauss(r) * s;
      this.g = new Float64Array(this.n); this.m = new Float64Array(this.n); this.v = new Float64Array(this.n); this.t = 0;
    }
    /* Trả về dự báo; giữ lại các bước để tính đạo hàm */
    tien(x) {
      const { H, R, G, w } = this, T = x.length, L = this.loai === "lstm", S = (this.S = { x, h: [new Float64Array(H)], c: [new Float64Array(H)], a: [] });
      for (let t = 0; t < T; t++) {
        const p = S.h[t], a = new Float64Array(G * H), h = new Float64Array(H), c = new Float64Array(H);
        for (let k = 0; k < G * H; k++) { let z = w[k * R + H] * x[t] + w[k * R + H + 1]; const o = k * R; for (let j = 0; j < H; j++) z += w[o + j] * p[j]; a[k] = L && ((k / H) | 0) !== 2 ? sig(z) : Math.tanh(z); }
        if (L) for (let i = 0; i < H; i++) { c[i] = a[i] * S.c[t][i] + a[H + i] * a[2 * H + i]; h[i] = a[3 * H + i] * Math.tanh(c[i]); } else h.set(a);
        S.a.push(a); S.h.push(h); S.c.push(c);
      }
      const o = G * H * R; let y = w[o + H]; for (let i = 0; i < H; i++) y += w[o + i] * S.h[T][i]; return y;
    }
    /* Cộng dồn đạo hàm của sai số, e = dLoss/dy. Trả về độ lớn đạo hàm theo h ở từng bước nếu cần xem */
    lui(e, xem) {
      const { H, R, G, w, g, S } = this, T = S.x.length, L = this.loai === "lstm", o = G * H * R; let dh = new Float64Array(H), dc = new Float64Array(H); const K = [];
      for (let i = 0; i < H; i++) { g[o + i] += e * S.h[T][i]; dh[i] = e * w[o + i]; } g[o + H] += e;
      for (let t = T - 1; t >= 0; t--) {
        if (xem) K[t] = Math.sqrt(dh.reduce((s, v) => s + v * v, 0));
        const a = S.a[t], p = S.h[t], dz = new Float64Array(G * H), nh = new Float64Array(H), nc = new Float64Array(H);
        if (L) for (let i = 0; i < H; i++) {
          const f = a[i], v = a[H + i], u = a[2 * H + i], r = a[3 * H + i], th = Math.tanh(S.c[t + 1][i]), d = dc[i] + dh[i] * r * (1 - th * th);
          dz[i] = d * S.c[t][i] * f * (1 - f); dz[H + i] = d * u * v * (1 - v); dz[2 * H + i] = d * v * (1 - u * u); dz[3 * H + i] = dh[i] * th * r * (1 - r); nc[i] = d * f;
        } else for (let i = 0; i < H; i++) dz[i] = dh[i] * (1 - a[i] * a[i]);
        for (let k = 0; k < G * H; k++) { const d = dz[k]; if (!d) continue; const q = k * R; for (let j = 0; j < H; j++) { g[q + j] += d * p[j]; nh[j] += d * w[q + j]; } g[q + H] += d * S.x[t]; g[q + H + 1] += d; }
        dh = nh; dc = nc;
      }
      return K;
    }
    buoc(lr, n) {
      const { g, m, v, w } = this; this.t++; let s = 0; for (let i = 0; i < this.n; i++) { g[i] /= n; s += g[i] * g[i]; } const c = Math.min(1, 1 / (Math.sqrt(s) + 1e-12)), a = 1 - 0.9 ** this.t, b = 1 - 0.999 ** this.t;
      for (let i = 0; i < this.n; i++) { const d = g[i] * c; m[i] = 0.9 * m[i] + 0.1 * d; v[i] = 0.999 * v[i] + 0.001 * d * d; w[i] -= (lr * (m[i] / a)) / (Math.sqrt(v[i] / b) + 1e-8); g[i] = 0; }
    }
    /* Một lượt qua toàn bộ dữ liệu, trả về sai số bình phương trung bình */
    hoc(X, Y, lr) { let L = 0; for (let i = 0; i < X.length; i++) { const e = this.tien(X[i]) - Y[i]; L += e * e; this.lui(2 * e); } this.buoc(lr, X.length); return L / X.length; }
  }
  return { Mang, rng, gauss };
});
