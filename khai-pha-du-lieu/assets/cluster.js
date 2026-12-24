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
    uniform(seed) {
      const r = rng(seed || 2), out = [];
      for (let i = 0; i < 100; i++) out.push({ x: 4 + r() * 92, y: 4 + r() * 64, t: 0 });
      return out;
    },
  };

  return { rng, gauss, dist, d2, initCentroids, nearest, assign, update, sse, kmeans, bestKmeans,
    neighbors, dbscan, kDistance, ari, silhouette, daviesBouldin, calinskiHarabasz, DATA, W, H };
});
