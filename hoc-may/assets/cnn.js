/* Phép tính của mạng tích chập: dùng cho các phòng thí nghiệm và cho mạng nhận chữ số đã huấn luyện (chuong-5/mang.js). */
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.CNN = f(); })(this, function () {
  "use strict";
  /* Tích chập một kênh trên mảng hai chiều; ngoài viền coi là 0 */
  function tich(A, K, s, p) {
    s = s || 1; p = p || 0; const n = A.length, m = A[0].length, k = K.length, H = Math.floor((n + 2 * p - k) / s) + 1, W = Math.floor((m + 2 * p - k) / s) + 1, o = [];
    for (let i = 0; i < H; i++) { o.push([]); for (let j = 0; j < W; j++) { let t = 0; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const r = A[i * s - p + a]; t += K[a][b] * ((r && r[j * s - p + b]) || 0); } o[i].push(t); } }
    return o;
  }
  const gop = (A, k, tb) => { const o = []; for (let i = 0; i + k <= A.length; i += k) { o.push([]); for (let j = 0; j + k <= A[0].length; j += k) { const v = []; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) v.push(A[i + a][j + b]); o[o.length - 1].push(tb ? v.reduce((x, y) => x + y, 0) / v.length : Math.max(...v)); } } return o; };
  /* Cỡ đầu ra theo một chiều */
  const co = (n, k, p, s) => Math.floor((n + 2 * p - k) / s) + 1;
  const giai = (b) => { const s = typeof atob === "function" ? atob(b) : Buffer.from(b, "base64").toString("binary"), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; };
  function nap(M) { const w = {}; for (const k in M) if (/^[cf]\d/.test(k)) { const q = new Int8Array(giai(M[k][2]).buffer), a = new Float32Array(q.length); for (let i = 0; i < a.length; i++) a[i] = q[i] * M[k][1]; w[k] = a; } return w; }
  function lop(x, C, n, W, B, O, k) { const h = n - k + 1, o = new Float32Array(O * h * h); for (let c = 0; c < O; c++) for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) { let t = B[c]; for (let d = 0; d < C; d++) for (let a = 0; a < k; a++) { const u = ((c * C + d) * k + a) * k, v = (d * n + i + a) * n + j; for (let b = 0; b < k; b++) t += W[u + b] * x[v + b]; } o[(c * h + i) * h + j] = t > 0 ? t : 0; } return o; }
  function nua(x, C, n) { const h = n >> 1, o = new Float32Array(C * h * h); for (let c = 0; c < C; c++) for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) { const q = (c * n + 2 * i) * n + 2 * j; o[(c * h + i) * h + j] = Math.max(x[q], x[q + 1], x[q + n], x[q + n + 1]); } return o; }
  function day(x, W, B, relu) { const n = B.length, m = x.length, o = new Float32Array(n); for (let i = 0; i < n; i++) { let t = B[i]; for (let j = 0; j < m; j++) t += W[i * m + j] * x[j]; o[i] = relu && t < 0 ? 0 : t; } return o; }
  const softmax = (z) => { const m = Math.max(...z), e = Array.from(z, (v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
  /* x: 784 số từ 0 đến 1. Trả về kết quả từng lớp */
  function chay(w, x) {
    const c1 = lop(x, 1, 28, w["c1.weight"], w["c1.bias"], 6, 5), p1 = nua(c1, 6, 24), c2 = lop(p1, 6, 12, w["c2.weight"], w["c2.bias"], 16, 5), p2 = nua(c2, 16, 8);
    const z = day(day(day(p2, w["f1.weight"], w["f1.bias"], 1), w["f2.weight"], w["f2.bias"], 1), w["f3.weight"], w["f3.bias"]); return { c1, p1, c2, p2, z, p: softmax(z) };
  }
  /* Ảnh vẽ tay cỡ bất kỳ (n×n, 0..1) về 28×28 như MNIST: cắt sát nét, co vào khung 20×20, đặt trọng tâm vào giữa */
  function chuan(a, n) {
    let x0 = n, x1 = -1, y0 = n, y1 = -1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (a[i * n + j] > 0.1) { x0 = Math.min(x0, j); x1 = Math.max(x1, j); y0 = Math.min(y0, i); y1 = Math.max(y1, i); }
    if (x1 < 0) return null; const c = Math.max(x1 - x0, y1 - y0) + 1, r = c / 20, h = Math.max(1, Math.ceil((y1 - y0 + 1) / r)), w = Math.max(1, Math.ceil((x1 - x0 + 1) / r)), s = new Float32Array(h * w); let M = 0, X = 0, Y = 0;
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) { let t = 0, k = 0; for (let u = Math.floor(y0 + i * r); u < y0 + (i + 1) * r; u++) for (let v = Math.floor(x0 + j * r); v < x0 + (j + 1) * r; v++) { k++; if (u < n && v < n) t += a[u * n + v]; } t /= k || 1; s[i * w + j] = t; M += t; X += t * (j + 0.5); Y += t * (i + 0.5); }
    const dx = Math.round(14 - X / M), dy = Math.round(14 - Y / M), o = new Float32Array(784); for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) { const u = i + dy, v = j + dx; if (u >= 0 && u < 28 && v >= 0 && v < 28) o[u * 28 + v] = s[i * w + j]; } return o;
  }
  return { tich, gop, co, giai, nap, chay, softmax, chuan };
});
