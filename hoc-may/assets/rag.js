/* Các bước của RAG viết bằng JavaScript: cắt đoạn, tách từ, TF-IDF, BM25, vector, tìm lai, đo trúng đích. */
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.RAG = f(); })(this, function () {
  "use strict";
  const tach = (s) => (s.toLowerCase().normalize("NFC").match(/[\p{L}\p{N}]+/gu) || []);
  /* Giống CountVectorizer(ngram_range=(1, 2)) của scikit-learn: bỏ từ một ký tự, thêm cặp từ liền nhau */
  const mau = (s, doi) => { const t = tach(s).filter((w) => w.length > 1); return doi ? t.concat(t.slice(1).map((w, i) => t[i] + " " + w)) : t; };
  /* Cắt đoạn. kieu: "dieu" (trước mỗi Điều/Chương/Mục/tiêu đề #), "doan" (đoạn văn), "tu" (theo số từ) */
  function cat(vb, o) {
    vb = vb.replace(/\r/g, "").normalize("NFC");
    if (o.kieu === "dieu") { const d = vb.split(/\n(?=\s*(?:Điều|Chương|Mục|Bài|Phần)\s+[\dIVXLC]+|#{1,4} )/).map((s) => s.trim()).filter(Boolean); return d.filter((s, i) => i || d.length === 1 || /^(?:Điều|Chương|Mục|Bài|Phần)\s+[\dIVXLC]+|^#/.test(s) || tach(s).length > 30).map((s) => ({ chu: s, lap: 0 })); }
    if (o.kieu === "doan") return vb.split(/\n\s*\n/).map((s) => s.trim()).filter((s) => tach(s).length > 2).map((s) => ({ chu: s, lap: 0 }));
    const t = vb.split(/\s+/).filter(Boolean), co = o.co, ch = Math.min(o.chong, co - 1), D = []; for (let d = 0; d < t.length; d += co - ch) { D.push({ chu: t.slice(d, d + co).join(" "), lap: d ? ch : 0 }); if (d + co >= t.length) break; } return D;
  }
  const dem = (t) => { const m = new Map(); t.forEach((w) => m.set(w, (m.get(w) || 0) + 1)); return m; };
  /* TF-IDF như TfidfVectorizer: idf = ln((1+n)/(1+df)) + 1, chuẩn hóa độ dài 1, điểm là cosin */
  function tfidf(D, doi) {
    const T = D.map((d) => dem(mau(d, doi))), df = new Map(); T.forEach((m) => m.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
    const idf = (w) => Math.log((1 + D.length) / (1 + (df.get(w) || 0))) + 1, V = (m) => { const v = new Map(); let s = 0; m.forEach((c, w) => { if (df.has(w)) { const x = c * idf(w); v.set(w, x); s += x * x; } }); s = Math.sqrt(s) || 1; v.forEach((x, w) => v.set(w, x / s)); return v; }, M = T.map(V);
    return (q) => { const v = V(dem(mau(q, doi))); return M.map((m) => { let s = 0; v.forEach((x, w) => (s += x * (m.get(w) || 0))); return s; }); };
  }
  function bm25(D, k1, b) {
    k1 = k1 == null ? 1.5 : k1; b = b == null ? 0.75 : b; const T = D.map(tach), M = T.map(dem), n = D.length, tb = T.reduce((s, t) => s + t.length, 0) / n || 1, df = new Map(); M.forEach((m) => m.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
    const idf = (w) => Math.log(1 + (n - (df.get(w) || 0) + 0.5) / ((df.get(w) || 0) + 0.5));
    const f = (q) => M.map((m, i) => tach(q).reduce((s, w) => { const c = m.get(w) || 0; return c ? s + (idf(w) * c * (k1 + 1)) / (c + k1 * (1 - b + (b * T[i].length) / tb)) : s; }, 0)); f.idf = idf; return f;
  }
  const cosin = (a, b) => { let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return s / (Math.sqrt(x * y) || 1); };
  const xepHang = (s) => s.map((v, i) => [i, v]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  /* Trộn nhiều bảng xếp hạng: điểm = tổng 1/(60 + hạng). Đoạn có điểm gốc bằng 0 thì không được cộng */
  const lai = (...S) => { const o = S[0].map(() => 0); S.forEach((s) => xepHang(s).forEach(([i, v], h) => { if (v > 0) o[i] += 1 / (61 + h); })); return o; };
  const trung = (diem, dung, k) => xepHang(diem).slice(0, k).some(([i, v]) => i === dung && v > 0);
  return { tach, mau, cat, tfidf, bm25, cosin, xepHang, lai, trung };
});
