/* Thuật toán phân cụm và bộ dữ liệu mẫu. Không phụ thuộc thư viện ngoài.
   Dùng được cả trong trình duyệt (window.Cluster) lẫn Node (để kiểm thử). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Cluster = factory();
})(this, function () {
  "use strict";

  /* Bộ sinh số giả ngẫu nhiên có hạt giống, để cả lớp nhìn thấy cùng một dữ liệu. */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  }
  const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const dist = (a, b) => Math.sqrt(d2(a, b));

  /* ---------- K-means ---------- */
  function initCentroids(pts, k, method, r) {
    if (method === "plus") {
      const c = [pts[Math.floor(r() * pts.length)]];
      while (c.length < k) {
        const w = pts.map((p) => Math.min(...c.map((q) => d2(p, q))));
        const total = w.reduce((s, v) => s + v, 0);
        let u = r() * total, i = 0;
        while (i < pts.length - 1 && (u -= w[i]) > 0) i++;
        c.push(pts[i]);
      }
      return c.map((p) => ({ x: p.x, y: p.y }));
    }
    const idx = pts.map((_, i) => i);
    for (let i = 0; i < k; i++) {
      const j = i + Math.floor(r() * (idx.length - i));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx.slice(0, k).map((i) => ({ x: pts[i].x, y: pts[i].y }));
  }
  function nearest(p, cents) {
    let best = 0, bd = Infinity;
    cents.forEach((c, i) => { const d = d2(p, c); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  const assign = (pts, cents) => pts.map((p) => nearest(p, cents));
  /* Cụm rỗng giữ nguyên tâm cũ. */
  function update(pts, labels, cents) {
    return cents.map((c, i) => {
      let n = 0, x = 0, y = 0;
      pts.forEach((p, j) => { if (labels[j] === i) { n++; x += p.x; y += p.y; } });
      return n ? { x: x / n, y: y / n } : { x: c.x, y: c.y };
    });
  }
  const sse = (pts, labels, cents) => pts.reduce((s, p, i) => s + d2(p, cents[labels[i]]), 0);
  function kmeans(pts, cents, maxIter) {
    let labels = assign(pts, cents), iter = 0;
    for (; iter < (maxIter || 100); iter++) {
      cents = update(pts, labels, cents);
      const next = assign(pts, cents);
      const same = next.every((v, i) => v === labels[i]);
      labels = next;
      if (same) break;
    }
    return { cents, labels, sse: sse(pts, labels, cents), iter };
  }
  function bestKmeans(pts, k, runs, seed) {
    const r = rng(seed || 1);
    let best = null;
    for (let i = 0; i < (runs || 20); i++) {
      const m = kmeans(pts, initCentroids(pts, k, "plus", r));
      if (!best || m.sse < best.sse) best = m;
    }
    return best;
  }

  /* ---------- DBSCAN ----------
     minPts tính cả chính điểm đang xét, giống min_samples của scikit-learn. */
  const neighbors = (pts, i, eps) => {
    const out = [];
    for (let j = 0; j < pts.length; j++) if (dist(pts[i], pts[j]) <= eps) out.push(j);
    return out;
  };
  function dbscan(pts, eps, minPts, trace) {
    const nb = pts.map((_, i) => neighbors(pts, i, eps));
    const core = nb.map((a) => a.length >= minPts);
    const labels = new Array(pts.length).fill(-1);
    const log = trace ? [] : null;
    let k = 0;
    for (let i = 0; i < pts.length; i++) {
      if (labels[i] !== -1) continue;
      if (!core[i]) { if (log) log.push({ t: "skip", i, n: nb[i].length }); continue; }
      labels[i] = k;
      if (log) log.push({ t: "start", i, n: nb[i].length, k });
      const queue = [i];
      while (queue.length) {
        const q = queue.shift(), added = [];
        if (core[q]) {
          for (const j of nb[q]) if (labels[j] === -1) { labels[j] = k; added.push(j); queue.push(j); }
        }
        if (log) log.push({ t: core[q] ? "expand" : "border", i: q, n: nb[q].length, k, added });
      }
      k++;
    }
    const type = pts.map((_, i) => (core[i] ? "core" : labels[i] >= 0 ? "border" : "noise"));
    return { labels, core, type, k, nb, log, noise: labels.filter((l) => l < 0).length };
  }
  /* Khoảng cách tới láng giềng thứ k (không kể chính nó), sắp giảm dần. */
  function kDistance(pts, k) {
    return pts
      .map((p) => pts.map((q) => dist(p, q)).sort((a, b) => a - b)[Math.min(k, pts.length - 1)])
      .sort((a, b) => b - a);
  }

  /* ---------- Phân cụm phân cấp ----------
     Cập nhật khoảng cách theo công thức Lance-Williams, độ cao giống linkage của SciPy.
     Cụm 0..n-1 là từng điểm, lần nhập thứ i tạo ra cụm n+i. a, b: hai cụm được nhập; h: độ cao; p, q: cặp điểm gần nhất. */
  function linkage(pts, method) {
    const n = pts.length, mem = pts.map((_, i) => [i]), D = pts.map((p) => pts.map((q) => dist(p, q))), out = [];
    let on = pts.map((_, i) => i);
    while (on.length > 1) {
      let a = -1, b = -1, h = Infinity;
      for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) if (D[on[i]][on[j]] < h) { h = D[on[i]][on[j]]; a = on[i]; b = on[j]; }
      const c = n + out.length, na = mem[a].length, nb = mem[b].length;
      let p = -1, q = -1, near = Infinity;
      mem[a].forEach((i) => mem[b].forEach((j) => { const d = dist(pts[i], pts[j]); if (d < near) { near = d; p = i; q = j; } }));
      on = on.filter((i) => i !== a && i !== b); D[c] = [];
      on.forEach((k) => {
        const x = D[a][k], y = D[b][k], nk = mem[k].length;
        D[c][k] = D[k][c] = method === "single" ? Math.min(x, y) : method === "complete" ? Math.max(x, y) : method === "average" ? (na * x + nb * y) / (na + nb)
          : Math.sqrt(((na + nk) * x * x + (nb + nk) * y * y - nk * h * h) / (na + nb + nk));
      });
      mem[c] = mem[a].concat(mem[b]); on.push(c); out.push({ a, b, h, p, q, n: mem[c].length });
    }
    return out;
  }
  /* Nhãn cụm sau m lần nhập đầu tiên */
  function cutTree(n, merges, m) {
    const up = Array.from({ length: n + m }, (_, i) => i), root = (i) => (up[i] === i ? i : (up[i] = root(up[i])));
    for (let i = 0; i < m; i++) up[root(merges[i].a)] = up[root(merges[i].b)] = n + i;
    const id = {}; let k = 0;
    return Array.from({ length: n }, (_, i) => { const r = root(i); return id[r] == null ? (id[r] = k++) : id[r]; });
  }

  /* ---------- Gaussian Mixture hai chiều, hiệp phương sai đầy đủ ----------
     Mô hình là mảng {w, x, y, a, b, c}: trọng số, tâm, ma trận hiệp phương sai [[a, b], [b, c]]. */
  function gmmStart(pts, k, r) {
    const n = pts.length, mx = pts.reduce((s, p) => s + p.x, 0) / n, my = pts.reduce((s, p) => s + p.y, 0) / n;
    const v = pts.reduce((s, p) => s + (p.x - mx) ** 2 + (p.y - my) ** 2, 0) / (2 * n * k);
    return initCentroids(pts, k, "plus", r).map((c) => ({ w: 1 / k, x: c.x, y: c.y, a: v, b: 0, c: v }));
  }
  function gmmLog(p, g) {
    const D = g.a * g.c - g.b * g.b, u = p.x - g.x, v = p.y - g.y;
    return Math.log(g.w) - Math.log(2 * Math.PI) - 0.5 * Math.log(D) - 0.5 * (g.c * u * u - 2 * g.b * u * v + g.a * v * v) / D;
  }
  /* Bước E: xác suất mỗi điểm thuộc từng thành phần và log hợp lý của cả dữ liệu */
  function gmmE(pts, M) {
    let ll = 0;
    const R = pts.map((p) => {
      const l = M.map((g) => gmmLog(p, g)), m = Math.max(...l), e = l.map((v) => Math.exp(v - m)), s = e.reduce((x, y) => x + y, 0);
      ll += m + Math.log(s); return e.map((v) => v / s);
    });
    return { R, ll };
  }
  /* Bước M: tâm, hiệp phương sai và trọng số mới. reg giữ cho elip không co về một điểm. */
  function gmmM(pts, R, reg) {
    return R[0].map((_, k) => {
      let w = 1e-9, x = 0, y = 0, a = 0, b = 0, c = 0;
      pts.forEach((p, i) => { w += R[i][k]; x += R[i][k] * p.x; y += R[i][k] * p.y; });
      x /= w; y /= w;
      pts.forEach((p, i) => { const r = R[i][k], u = p.x - x, v = p.y - y; a += r * u * u; b += r * u * v; c += r * v * v; });
      return { w: w / pts.length, x, y, a: a / w + reg, b: b / w, c: c / w + reg };
    });
  }
  function gmm(pts, k, runs, seed, reg) {
    const r = rng(seed || 1), g = reg == null ? 0.2 : reg; let best = null;
    for (let t = 0; t < (runs || 5); t++) {
      let M = gmmStart(pts, k, r), E = gmmE(pts, M), i = 0;
      for (; i < 300; i++) { M = gmmM(pts, E.R, g); const F = gmmE(pts, M), stop = Math.abs(F.ll - E.ll) < 1e-4 * pts.length; E = F; if (stop) break; }
      if (!best || E.ll > best.ll) best = { M, R: E.R, ll: E.ll, iter: i + 1 };
    }
    best.labels = best.R.map((q) => q.indexOf(Math.max(...q)));
    best.bic = bic(best.ll, k, pts.length);
    return best;
  }
  /* Mỗi thành phần hai chiều có 2 số cho tâm và 3 số cho hiệp phương sai, cộng k − 1 trọng số */
  const bic = (ll, k, n) => (6 * k - 1) * Math.log(n) - 2 * ll;

  /* Chỉ số Rand hiệu chỉnh (ARI): 1 là trùng khớp, quanh 0 là ngẫu nhiên. */
  function ari(a, b) {
    const c2 = (n) => (n * (n - 1)) / 2;
    const t = {}, ra = {}, rb = {};
    a.forEach((x, i) => {
      const y = b[i], key = x + "|" + y;
      t[key] = (t[key] || 0) + 1; ra[x] = (ra[x] || 0) + 1; rb[y] = (rb[y] || 0) + 1;
    });
    const sum = (o) => Object.values(o).reduce((s, n) => s + c2(n), 0);
    const st = sum(t), sa = sum(ra), sb = sum(rb), e = (sa * sb) / c2(a.length), m = (sa + sb) / 2;
    return m === e ? 1 : (st - e) / (m - e);
  }

  /* ---------- Đánh giá phân cụm không cần nhãn ----------
     Điểm nhiễu (nhãn âm) bị bỏ qua. Trả về null khi có ít hơn 2 cụm. */
  function groups(labels) {
    const g = {};
    labels.forEach((l, i) => { if (l >= 0) (g[l] = g[l] || []).push(i); });
    return g;
  }
  function silhouette(pts, labels) {
    const g = groups(labels), ks = Object.keys(g);
    if (ks.length < 2) return null;
    const each = pts.map((p, i) => {
      if (labels[i] < 0) return null;
      const mean = (k) => g[k].reduce((s, j) => s + dist(p, pts[j]), 0);
      const own = g[labels[i]].length;
      let b = Infinity, near = null;
      ks.forEach((k) => { if (+k !== labels[i]) { const m = mean(k) / g[k].length; if (m < b) { b = m; near = +k; } } });
      if (own === 1) return { a: 0, b, s: 0, near };
      const a = mean(labels[i]) / (own - 1);
      return { a, b, s: (b - a) / Math.max(a, b), near };
    });
    const ok = each.filter(Boolean);
    return { each, avg: ok.reduce((s, e) => s + e.s, 0) / ok.length };
  }
  function centers(pts, g) {
    return Object.values(g).map((ix) => ({ x: ix.reduce((s, i) => s + pts[i].x, 0) / ix.length, y: ix.reduce((s, i) => s + pts[i].y, 0) / ix.length }));
  }
  function daviesBouldin(pts, labels) {
    const g = groups(labels), ix = Object.values(g), c = centers(pts, g);
    if (ix.length < 2) return null;
    const sp = ix.map((a, k) => a.reduce((s, i) => s + dist(pts[i], c[k]), 0) / a.length);
    return c.reduce((s, ci, i) => s + Math.max(...c.map((cj, j) => (i === j ? -Infinity : (sp[i] + sp[j]) / dist(ci, cj)))), 0) / c.length;
  }
  function calinskiHarabasz(pts, labels) {
    const g = groups(labels), ix = Object.values(g), c = centers(pts, g), n = ix.reduce((s, a) => s + a.length, 0), k = ix.length;
    if (k < 2 || n <= k) return null;
    const m = { x: 0, y: 0 };
    ix.flat().forEach((i) => { m.x += pts[i].x / n; m.y += pts[i].y / n; });
    const B = ix.reduce((s, a, q) => s + a.length * d2(c[q], m), 0), W = ix.reduce((s, a, q) => s + a.reduce((t, i) => t + d2(pts[i], c[q]), 0), 0);
    return (B / (k - 1)) / (W / (n - k));
  }

  /* ---------- Dữ liệu mẫu, hệ tọa độ 100 x 72 ---------- */
  const W = 100, H = 72;
  const inside = (p) => p.x > 2 && p.x < W - 2 && p.y > 2 && p.y < H - 2;
  function blob(r, n, cx, cy, s, t) {
    const out = [];
    while (out.length < n) {
      const p = { x: cx + gauss(r) * s, y: cy + gauss(r) * s, t };
      if (inside(p)) out.push(p);
    }
    return out;
  }
  const DATA = {
    blobs(seed) {
      const r = rng(seed || 7);
      return [...blob(r, 32, 22, 20, 5.5, 0), ...blob(r, 32, 52, 53, 5.5, 1), ...blob(r, 32, 79, 22, 5.5, 2)];
    },
    five(seed) {
      const r = rng(seed || 11);
      return [...blob(r, 22, 17, 17, 4, 0), ...blob(r, 22, 18, 55, 4, 1), ...blob(r, 22, 50, 36, 4, 2),
        ...blob(r, 22, 82, 17, 4, 3), ...blob(r, 22, 82, 55, 4, 4)];
    },
    moons(seed) {
      const r = rng(seed || 3), out = [];
      for (let i = 0; i < 60; i++) {
        const a = (Math.PI * i) / 59;
        out.push({ x: 38 + 24 * Math.cos(a) + gauss(r) * 1.3, y: 28 - 0 + 24 * Math.sin(a) + gauss(r) * 1.3, t: 0 });
        out.push({ x: 62 - 24 * Math.cos(a) + gauss(r) * 1.3, y: 42 - 24 * Math.sin(a) + gauss(r) * 1.3, t: 1 });
      }
      return out;
    },
    rings(seed) {
      const r = rng(seed || 5), out = [];
      for (let i = 0; i < 90; i++) {
        const a = (2 * Math.PI * i) / 90;
        out.push({ x: 50 + 30 * Math.cos(a) + gauss(r) * 0.9, y: 36 + 30 * Math.sin(a) + gauss(r) * 0.9, t: 0 });
      }
      return out.concat(blob(r, 45, 50, 36, 4.5, 1));
    },
    noisy(seed) {
      const r = rng(seed || 9);
      const base = [...blob(r, 36, 25, 24, 4, 0), ...blob(r, 36, 55, 50, 4, 1)];
      const far = [[92, 8], [95, 12], [90, 66], [8, 64], [70, 10], [95, 40], [6, 45], [40, 5]];
      return base.concat(far.map(([x, y]) => ({ x, y, t: -1 })));
    },
    density(seed) {
      const r = rng(seed || 4);
      return [...blob(r, 50, 20, 24, 1.8, 0), ...blob(r, 50, 33, 24, 1.8, 1), ...blob(r, 40, 72, 44, 8.5, 2)];
    },
    /* Ít điểm hơn, đủ thưa để đọc được cây phân cấp */
    three(seed) {
      const r = rng(seed || 6);
      return [...blob(r, 12, 22, 20, 5, 0), ...blob(r, 12, 50, 52, 5, 1), ...blob(r, 12, 79, 24, 5, 2)];
    },
    crescents(seed) { return DATA.moons(seed || 3).filter((_, i) => i % 4 < 2); },
    bridge(seed) {
      const r = rng(seed || 8), out = [...blob(r, 16, 24, 36, 5.5, 0), ...blob(r, 16, 76, 36, 5.5, 1)];
      for (let i = 0; i < 7; i++) out.push({ x: 34 + i * 5.2 + gauss(r) * 0.6, y: 36 + gauss(r) * 1.4, t: i < 4 ? 0 : 1 });
      return out;
    },
    /* Cụm hình bầu dục xiên */
    oval(seed) {
      const r = rng(seed || 12), out = [];
      [[33, 28, 0], [49, 36, 1], [65, 44, 2]].forEach(([x, y, t]) => {
        for (let i = 0; i < 45;) { const u = gauss(r) * 13, v = gauss(r) * 2.4, p = { x: x + u * 0.5 + v * 0.87, y: y - u * 0.87 + v * 0.5, t }; if (inside(p)) { out.push(p); i++; } }
      });
      return out;
    },
    /* Hai cụm chồng lấn, một to một nhỏ */
    overlap(seed) {
      const r = rng(seed || 15);
      return [...blob(r, 85, 42, 36, 11, 0), ...blob(r, 45, 70, 30, 4, 1)];
    },
    uniform(seed) {
      const r = rng(seed || 2), out = [];
      for (let i = 0; i < 100; i++) out.push({ x: 4 + r() * 92, y: 4 + r() * 64, t: 0 });
      return out;
    },
  };

  return { rng, gauss, dist, d2, initCentroids, nearest, assign, update, sse, kmeans, bestKmeans,
    neighbors, dbscan, kDistance, linkage, cutTree, gmmStart, gmmE, gmmM, gmm, bic, ari, silhouette, daviesBouldin, calinskiHarabasz, DATA, W, H };
});
