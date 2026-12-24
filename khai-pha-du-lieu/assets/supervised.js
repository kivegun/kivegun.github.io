/* Thuật toán học có giám sát và các chỉ số đánh giá, chạy trong trình duyệt.
   Điểm dữ liệu là {x, y}; nhãn phân loại là số nguyên từ 0. */
(function () {
  "use strict";
  const sum = (a, f) => a.reduce((s, v, i) => s + (f ? f(v, i) : v), 0);
  const mean = (a) => sum(a) / a.length;

  /* Hồi quy tuyến tính một biến, nghiệm bình phương tối thiểu */
  function ols(xs, ys) {
    const mx = mean(xs), my = mean(ys);
    const w = sum(xs, (x, i) => (x - mx) * (ys[i] - my)) / sum(xs, (x) => (x - mx) ** 2);
    return { w, b: my - w * mx };
  }
  function regMetrics(y, p, k) {
    const n = y.length, my = mean(y), e = y.map((v, i) => v - p[i]);
    const sse = sum(e, (v) => v * v), sst = sum(y, (v) => (v - my) ** 2), mse = sse / n, r2 = 1 - sse / sst;
    return { sse, sst, mae: sum(e, Math.abs) / n, mse, rmse: Math.sqrt(mse), r2, adj: 1 - ((1 - r2) * (n - 1)) / (n - (k || 1) - 1), mape: (sum(e, (v, i) => Math.abs(v / y[i])) / n) * 100 };
  }

  /* Hồi quy logistic một biến, giải bằng Newton, không điều chuẩn */
  const sigmoid = (z) => 1 / (1 + Math.exp(-z));
  function logistic(xs, ys) {
    const m = mean(xs); let w = 0, b = 0;
    for (let t = 0; t < 50; t++) {
      let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
      xs.forEach((x0, i) => { const x = x0 - m, p = sigmoid(w * x + b), r = p * (1 - p), d = p - ys[i]; g0 += d; g1 += d * x; h00 += r; h01 += r * x; h11 += r * x * x; });
      const D = h00 * h11 - h01 * h01, db = (h11 * g0 - h01 * g1) / D, dw = (h00 * g1 - h01 * g0) / D;
      b -= db; w -= dw;
      if (Math.abs(db) + Math.abs(dw) < 1e-10) break;
    }
    return { w, b: b - w * m };
  }
  const logLoss = (ys, ps) => -sum(ys, (y, i) => { const p = Math.min(1 - 1e-15, Math.max(1e-15, ps[i])); return y ? Math.log(p) : Math.log(1 - p); }) / ys.length;

  /* KNN. metric: "l2" (Euclid) hoặc "l1" (Manhattan). Hòa phiếu thì chọn nhãn nhỏ hơn, như scikit-learn. */
  const D = { l2: (a, b) => Math.hypot(a.x - b.x, a.y - b.y), l1: (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) };
  function neighbors(pts, q, k, metric) {
    const f = D[metric || "l2"];
    return pts.map((p, i) => ({ i, d: f(p, q) })).sort((a, b) => a.d - b.d).slice(0, k);
  }
  function vote(labels) {
    const n = []; labels.forEach((l) => (n[l] = (n[l] || 0) + 1));
    let b = 0; for (let l = 0; l < n.length; l++) if ((n[l] || 0) > (n[b] || 0)) b = l;
    return b;
  }
  const knn = (pts, lab, q, k, metric) => vote(neighbors(pts, q, k, metric).map((o) => lab[o.i]));

  /* SVM hai lớp (y là +1 hoặc −1), giải bài toán đối ngẫu bằng SMO, chọn cặp vi phạm nhiều nhất */
  const KER = { linear: (a, b) => a.x * b.x + a.y * b.y, rbf: (a, b, g) => Math.exp(-g * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2)) };
  function svm(pts, y, o) {
    const n = pts.length, C = o.C, k = KER[o.kernel], g = o.gamma, K = pts.map((p) => pts.map((q) => k(p, q, g)));
    const a = new Float64Array(n), G = new Float64Array(n).fill(-1); let up, lo;
    for (let it = 0; it < 100000; it++) {
      let i = -1, j = -1; up = -Infinity; lo = Infinity;
      for (let t = 0; t < n; t++) {
        const v = -y[t] * G[t];
        if ((y[t] > 0 ? a[t] < C : a[t] > 0) && v > up) { up = v; i = t; }
        if ((y[t] > 0 ? a[t] > 0 : a[t] < C) && v < lo) { lo = v; j = t; }
      }
      if (up - lo < 1e-4) break;
      const s = Math.min((up - lo) / Math.max(K[i][i] + K[j][j] - 2 * K[i][j], 1e-12), y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
      a[i] += y[i] * s; a[j] -= y[j] * s;
      for (const t of [i, j]) { if (a[t] < 1e-12) a[t] = 0; if (C - a[t] < 1e-12 * C) a[t] = C; }
      for (let t = 0; t < n; t++) G[t] += y[t] * s * (K[i][t] - K[j][t]);
    }
    const free = []; for (let t = 0; t < n; t++) if (a[t] > 0 && a[t] < C) free.push(-y[t] * G[t]);
    const b = free.length ? mean(free) : (up + lo) / 2, sv = [];
    for (let t = 0; t < n; t++) if (a[t] > 0) sv.push(t);
    return { a, b, sv, f: (q) => b + sum(sv, (t) => a[t] * y[t] * k(pts[t], q, g)) };
  }

  /* Đường thẳng qua hai điểm p, q: khoảng cách có dấu từ một điểm tới đường */
  function side(p, q) { const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1e-9; return (r) => ((r.x - p.x) * dy - (r.y - p.y) * dx) / L; }
  /* Nửa lề của một đường: khoảng cách nhỏ nhất nếu chia đúng hai lớp, ngược lại là 0 */
  function halfMargin(pts, lab, p, q) {
    const f = side(p, q), d = pts.map(f), s = Math.sign(d[lab.indexOf(0)]);
    return d.every((v, i) => (lab[i] === 0 ? v * s > 0 : v * s < 0)) ? Math.min(...d.map(Math.abs)) : 0;
  }
  /* Lề lớn nhất, duyệt hết: đường trung trực của một cặp khác lớp, hoặc đường song song với một cạnh của một lớp */
  function maxMargin(pts, lab) {
    let best = { m: 0 };
    const test = (p, d) => { const q = { x: p.x + d.x, y: p.y + d.y }, m = halfMargin(pts, lab, p, q); if (m > best.m + 1e-9) best = { m, p, q }; };
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    pts.forEach((a, i) => pts.forEach((b, j) => {
      if (lab[i] === 0 && lab[j] === 1) test(mid(a, b), { x: b.y - a.y, y: a.x - b.x });
      if (i < j && lab[i] === lab[j]) pts.forEach((c, k) => { if (lab[k] !== lab[i]) test(mid(a, c), { x: b.x - a.x, y: b.y - a.y }); });
    }));
    return best;
  }

  /* Đánh giá phân loại nhị phân */
  function confusion(y, p) { const c = { tp: 0, fp: 0, fn: 0, tn: 0 }; y.forEach((v, i) => c[v ? (p[i] ? "tp" : "fn") : p[i] ? "fp" : "tn"]++); return c; }
  function clsMetrics({ tp, fp, fn, tn }) {
    const pr = tp + fp ? tp / (tp + fp) : null, re = tp + fn ? tp / (tp + fn) : null, q = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
    return { acc: (tp + tn) / (tp + fp + fn + tn), pr, re, f1: (2 * tp) / (2 * tp + fp + fn), fpr: fp / (fp + tn), mcc: q ? (tp * tn - fp * fn) / q : 0 };
  }
  function roc(y, s) {
    const P = sum(y), N = y.length - P, out = [{ x: 0, y: 0 }];
    [...new Set(s)].sort((a, b) => b - a).forEach((t) => { let a = 0, b = 0; s.forEach((v, i) => { if (v >= t) y[i] ? a++ : b++; }); out.push({ x: b / N, y: a / P, t }); });
    return { pts: out, auc: sum(out.slice(1), (p, i) => ((p.x - out[i].x) * (p.y + out[i].y)) / 2) };
  }

  window.Sup = { ols, regMetrics, sigmoid, logistic, logLoss, D, neighbors, vote, knn, svm, side, halfMargin, maxMargin, confusion, clsMetrics, roc };
})();
