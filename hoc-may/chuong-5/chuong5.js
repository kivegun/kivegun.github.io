(function () {
  "use strict";
  const { $, $$, vn, chapter, draw, part, deck } = UI, { rand, pick, say, nut, truot, thanh, phieu, bo, ontap, cauSo, chep } = CNS, W = CNN.nap(MANG);
  chapter(35);
  const LOC = { doc: ["Cạnh dọc", [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]], ngang: ["Cạnh ngang", [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]], mo: ["Làm mờ", [[1, 1, 1], [1, 1, 1], [1, 1, 1]], 9], net: ["Làm nét", [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]], vien: ["Mọi đường viền", [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]]] };
  const so = (v) => vn(v, Number.isInteger(v) ? 0 : 2);
  /* Vẽ ma trận 0..1 (trắng đen) lên canvas */
  function to(c, A, f) { const h = A.length, w = A[0].length; c.width = w; c.height = h; const g = c.getContext("2d"), d = g.createImageData(w, h); for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) { const v = Math.max(0, Math.min(255, (f ? f(A[i][j]) : A[i][j]) * 255)), k = (i * w + j) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } g.putImageData(d, 0, 0); }
  const hang = (a, n, w, o) => [...Array(n)].map((_, i) => Array.from(a.slice((o || 0) + i * w, (o || 0) + (i + 1) * w)));
  const mau = (i) => Float32Array.from(CNN.giai(MANG.mau[i]), (v) => v / 255);
  /* Lưới số có tô sáng ô và cụm ô */
  const luoi = (A, o) => { o = o || {}; const n = A[0].length; return `<div class="luoi" style="grid-template-columns:repeat(${n},auto)">${A.map((r, i) => r.map((v, j) => { const t = o.bam ? "button" : "span", s = o.sang && o.sang(i, j), m = o.mau ? o.mau(v, i, j) : ""; return `<${t} ${o.bam ? `type="button" data-i="${i}" data-j="${j}" aria-label="hàng ${i + 1} cột ${j + 1}: ${v}"` : ""} class="${s ? "chon" : ""}" style="${m ? "background:" + m : ""}">${v == null ? "" : so(v)}</${t}>`; }).join("")).join("")}</div>`; };

  /* Khung viết tay: gọi fn(ảnh 28×28 hoặc null) sau mỗi nét */
  function viet(c, fn) {
    const n = c.width, g = c.getContext("2d", { willReadFrequently: true }); let p = null, ver = 0;
    const xoa = () => { g.fillStyle = "#000"; g.fillRect(0, 0, n, n); ver++; fn(null); }, doc = () => { const d = g.getImageData(0, 0, n, n).data, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255; fn(CNN.chuan(a, n)); };
    const o = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) * n) / r.width, ((e.clientY - r.top) * n) / r.height]; };
    const ve = (q) => { g.strokeStyle = "#fff"; g.lineWidth = n / 13; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...(p || q)); g.lineTo(q[0] + 0.01, q[1]); g.stroke(); p = q; };
    c.addEventListener("pointerdown", (e) => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {} p = null; ve(o(e)); }); c.addEventListener("pointermove", (e) => { if (p) ve(o(e)); });
    const thoi = () => { if (p) { p = null; doc(); } }; c.addEventListener("pointerup", thoi); c.addEventListener("pointercancel", thoi);
    return { xoa, dat(x) { const t = document.createElement("canvas"); to(t, hang(x, 28, 28)); g.imageSmoothingEnabled = true; g.drawImage(t, 0, 0, n, n); fn(x); }, get ver() { return ver; } };
  }

  part(function () {
    const k = viet($("#h-c"), (x) => { if (!x) { $("#h-k").textContent = ""; return; } const p = CNN.chay(W, x).p, i = p.indexOf(Math.max(...p)), t = p.map((v, j) => [v, j]).sort((a, b) => b[0] - a[0])[1]; $("#h-k").textContent = `Số ${i}`; $("#h-g").textContent = `Softmax ${vn(p[i] * 100, 1)}%. Kế đến là số ${t[1]}, ${vn(t[0] * 100, 1)}%.`; });
    $("#h-x").onclick = () => { k.xoa(); $("#h-g").textContent = "Viết một chữ số từ 0 đến 9 bằng chuột hoặc ngón tay."; }; k.dat(mau(7));
  });

  part(function () {
    let i = 4, A; const c = $("#px-c"), xem = (y, x) => { y = Math.max(3, Math.min(24, y)); x = Math.max(3, Math.min(24, x)); const V = A.slice(y - 3, y + 4).map((r) => r.slice(x - 3, x + 4).map((v) => Math.round(v * 255))); $("#px-b").innerHTML = luoi(V, { mau: (v) => `rgb(${v},${v},${v});color:${v > 130 ? "#000" : "#fff"}` }); to(c, A); const g = c.getContext("2d"); g.strokeStyle = "#ff9b3d"; g.lineWidth = 0.6; g.strokeRect(x - 3, y - 3, 7, 7); $("#px-s").textContent = `Hàng ${y - 2} đến ${y + 4}, cột ${x - 2} đến ${x + 4}. 0 là đen, 255 là trắng. Bấm vào chỗ khác trên ảnh để xem.`; };
    const ve = () => { A = hang(mau(i), 28, 28); xem(13, 13); }; c.addEventListener("click", (e) => { const r = c.getBoundingClientRect(); xem(Math.floor(((e.clientY - r.top) / r.height) * 28), Math.floor(((e.clientX - r.left) / r.width) * 28)); });
    $("#px-k").onclick = () => { i = (i + 3) % MANG.mau.length; ve(); }; ve();
  });

  part(function () {
    const A = [[0, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, 1], [0, 0, 0, 1, 1, 1]]; let loc = "doc", ch = [0, 0], tm = 0, den = 99;
    const s = truot("tr-s", (v) => v, () => dung()), p = truot("tr-p", (v) => v, () => dung()), dung = () => { clearInterval(tm); tm = 0; den = 999; ch = [0, 0]; ve(); };
    nut($("#tr-k"), [["doc", "Cạnh dọc"], ["ngang", "Cạnh ngang"], ["vien", "Mọi đường viền"]], loc, (v) => { loc = v; if (tm !== 0 || $("#tr-o").innerHTML) dung(); });
    function ve() {
      const K = LOC[loc][1], S = s(), P = p(), n = 6 + 2 * P, B = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (A[i - P] && A[i - P][j - P] != null ? A[i - P][j - P] : 0))), O = CNN.tich(A, K, S, P), m = O.length; let [x, y] = ch; if (x >= m || y >= m) ch = [x, y] = [0, 0];
      const trong = (i, j) => i >= x * S && i < x * S + 3 && j >= y * S && j < y * S + 3, vien = (i, j) => i < P || j < P || i >= n - P || j >= n - P;
      $("#tr-a").innerHTML = luoi(B, { bam: 1, mau: (v, i, j) => (trong(i, j) ? (v ? "#ffb678" : "#fde3c8") : vien(i, j) ? "#dfe5ef" : v ? "#c9c2f0" : "#fff") }); $("#tr-f").innerHTML = luoi(K, { mau: () => "#fde3c8" });
      $("#tr-o").innerHTML = luoi(O.map((r, i) => r.map((v, j) => (i * m + j <= den ? v : null))), { bam: 1, sang: (i, j) => i === x && j === y, mau: (v) => (v > 0 ? "#d3efdf" : v < 0 ? "#f9d9d3" : "#fff") });
      $$("#tr-a button").forEach((b) => { const i = b.dataset.i - P, j = b.dataset.j - P; if (A[i] && A[i][j] != null) b.onclick = () => { A[i][j] ^= 1; ve(); $(`#tr-a [data-i="${i + P}"][data-j="${j + P}"]`).focus({ preventScroll: true }); }; else b.disabled = true; });
      $$("#tr-o button").forEach((b) => (b.onclick = () => { clearInterval(tm); tm = 0; den = 999; ch = [+b.dataset.i, +b.dataset.j]; ve(); $(`#tr-o [data-i="${ch[0]}"][data-j="${ch[1]}"]`).focus({ preventScroll: true }); }));
      const T = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const v = B[x * S + a][y * S + b], k = K[a][b]; if (v && k) T.push(`${v}·(${k})`); }
      say($("#tr-t"), `<p>Ô hàng ${x + 1}, cột ${y + 1}: <span class="num">${T.length ? T.join(" + ") + " = " + O[x][y] : "mọi tích đều bằng 0"}</span></p><p>Đầu ra ${m} × ${m}, vì ⌊(6 + 2·${P} − 3)/${S}⌋ + 1 = ${m}.</p>`);
    }
    $("#tr-c").onclick = () => { clearInterval(tm); const m = CNN.co(6, 3, p(), s()); let k = -1; tm = setInterval(() => { if (++k >= m * m) { clearInterval(tm); tm = 0; return; } den = k; ch = [(k / m) | 0, k % m]; ve(); }, 420); }; dung();
  });

  /* Ba cảnh vẽ bằng lệnh, 96×96, thang xám */
  const CANH = { cau: ["Cầu Trường Tiền", (g) => { g.fillStyle = "#c9c9c9"; g.fillRect(0, 0, 96, 70); g.fillStyle = "#f4f4f4"; g.beginPath(); g.arc(76, 16, 8, 0, 7); g.fill(); g.fillStyle = "#6a6a6a"; g.fillRect(0, 70, 96, 26); g.strokeStyle = "#222"; g.lineWidth = 2.4; for (let k = 0; k < 3; k++) { const x = 4 + k * 30; g.beginPath(); g.ellipse(x + 14, 54, 14, 20, 0, Math.PI, 0); g.stroke(); g.lineWidth = 1.2; for (let q = 1; q < 6; q++) { const u = (q * 28) / 6, h = 20 * Math.sqrt(1 - ((u - 14) / 14) ** 2); g.beginPath(); g.moveTo(x + u, 54); g.lineTo(x + u, 54 - h); g.stroke(); } g.lineWidth = 2.4; g.fillStyle = "#333"; g.fillRect(x - 3, 57, 5, 20); } g.fillRect(89, 57, 5, 20); g.fillStyle = "#222"; g.fillRect(0, 53, 96, 4); }],
    nha: ["Ngôi nhà", (g) => { g.fillStyle = "#dedede"; g.fillRect(0, 0, 96, 96); g.fillStyle = "#8d8d8d"; g.fillRect(0, 80, 96, 16); g.fillStyle = "#555"; g.beginPath(); g.moveTo(14, 42); g.lineTo(48, 14); g.lineTo(82, 42); g.fill(); g.fillStyle = "#f6f6f6"; g.fillRect(20, 42, 56, 38); g.fillStyle = "#333"; g.fillRect(42, 56, 13, 24); g.fillStyle = "#777"; g.fillRect(26, 50, 11, 11); g.fillRect(60, 50, 11, 11); g.fillStyle = "#444"; g.fillRect(86, 36, 3, 44); }],
    so: ["Chữ số", (g) => { const t = document.createElement("canvas"); to(t, hang(mau(10), 28, 28)); g.drawImage(t, 0, 0, 96, 96); }] };
  const canh = (k) => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d", { willReadFrequently: true }); CANH[k][1](g); return xam(g); }, xam = (g) => { const d = g.getImageData(0, 0, 96, 96).data, A = []; for (let i = 0; i < 96; i++) { A.push([]); for (let j = 0; j < 96; j++) { const k = (i * 96 + j) * 4; A[i].push((0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]) / 255); } } return A; };
  const ketqua = (c, A, K, chia, relu) => { const O = CNN.tich(A, K.map((r) => r.map((v) => v / (chia || 1)))), t = K.flat().reduce((a, b) => a + b, 0), am = Math.abs(t) < 1e-9; to(c, O, (v) => (relu || !am ? v : 0.5 + v / 3)); };

  part(function () {
    let A, K, chia = 1, ten = "doc"; const ve = () => { to($("#bl-v"), A); ketqua($("#bl-r"), A, K, chia, $("#bl-relu").checked); const t = K.flat().reduce((a, b) => a + b, 0); say($("#bl-s"), `Tổng các số trong bộ lọc là ${so(t)}${chia > 1 ? `, chia cho ${chia}` : ""}. ` + (Math.abs(t) < 1e-9 ? "Vùng đều màu cho kết quả 0" + ($("#bl-relu").checked ? " nên thành đen, chỉ còn chỗ sáng dần theo đúng chiều của bộ lọc." : " (xám giữa). Trắng là dương, đen là âm.") : "Vùng đều màu giữ độ sáng theo tỉ lệ này.")); };
    const luoiK = () => { $("#bl-f").innerHTML = `<div class="luoi" style="grid-template-columns:repeat(3,auto)">${K.map((r, i) => r.map((v, j) => `<input type="text" inputmode="numeric" value="${v}" data-i="${i}" data-j="${j}" aria-label="Bộ lọc hàng ${i + 1} cột ${j + 1}" style="width:3rem">`).join("")).join("")}</div>`; $$("#bl-f input").forEach((e) => (e.oninput = () => { const v = parseFloat(e.value.replace(",", ".").replace("−", "-")); if (!isNaN(v)) { K[e.dataset.i][e.dataset.j] = v; ve(); } })); };
    nut($("#bl-a"), Object.keys(CANH).map((k) => [k, CANH[k][0]]), "cau", (v) => { A = canh(v); if (K) ve(); });
    nut($("#bl-k"), Object.keys(LOC).map((k) => [k, LOC[k][0]]), ten, (v) => { K = LOC[v][1].map((r) => r.slice()); chia = LOC[v][2] || 1; luoiK(); ve(); }); $("#bl-relu").onchange = ve;
    $("#bl-u").onchange = (e) => { const f = e.target.files[0]; if (!f) return; const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d", { willReadFrequently: true }), s = Math.min(i.width, i.height); g.drawImage(i, (i.width - s) / 2, (i.height - s) / 2, s, s, 0, 0, 96, 96); A = xam(g); ve(); URL.revokeObjectURL(u); }; i.onerror = () => say($("#bl-s"), "Không đọc được tệp này. Chọn ảnh jpg hoặc png.", "no"); i.src = u; };
  });

  part(function () {
    const M = { so: ["Mạng đọc chữ số", [28, 1], [["c", 6, 5, 1, 0], ["p", 2, 2], ["c", 16, 5, 1, 0], ["p", 2, 2], ["f"], ["d", 120], ["d", 84], ["d", 10]]], anh: ["Ảnh màu 64 × 64, 4 lớp", [64, 3], [["c", 16, 3, 1, 1], ["p", 2, 2], ["c", 32, 3, 1, 1], ["p", 2, 2], ["f"], ["d", 64], ["d", 4]]], trong: ["Mạng trống", [32, 3], []] }; let v, L;
    nut($("#xm-m"), Object.keys(M).map((k) => [k, M[k][0]]), "so", (k) => { v = M[k][1]; L = M[k][2].map((l) => l.slice()); if ($("#xm-o")) { o(); ve(); } });
    function o() { const k = $("#xm-k").value, c = (i, n, v, a, b) => `<label class="f" for="xm-${i}">${n}</label><input type="number" id="xm-${i}" min="${a}" max="${b}" value="${v}" inputmode="numeric">`; $("#xm-o").innerHTML = k === "c" ? `<div class="doi"><div>${c("n", "Số bộ lọc", 32, 1, 512)}</div><div>${c("kk", "Cỡ bộ lọc", 3, 1, 11)}</div><div>${c("s", "Stride", 1, 1, 4)}</div><div>${c("p", "Padding", 1, 0, 5)}</div></div>` : k === "p" ? c("kk", "Cỡ ô gộp, cũng là bước", 2, 2, 4) : k === "d" ? c("n", "Số nơ-ron", 64, 1, 4096) : '<p class="note">Lớp này không có gì để chọn.</p>'; }
    /* Tính hình dạng qua từng lớp; trả về [bảng, lỗi] */
    function tinh() { let [n, c] = v, ph = 0, T = 0, loi = ""; const B = [["Ảnh vào", `(${c}, ${n}, ${n})`, 0]]; for (const l of L) { if (l[0] === "c") { if (ph) { loi = "Đã trải phẳng thì không dùng tích chập được nữa."; break; } const m = CNN.co(n, l[2], l[4], l[3]), t = (l[2] * l[2] * c + 1) * l[1]; if (m < 1) { loi = `Bản đồ chỉ còn ${n} × ${n}, nhỏ hơn bộ lọc ${l[2]} × ${l[2]}.`; break; } n = m; c = l[1]; T += t; B.push([`Conv2d, ${l[1]} bộ lọc ${l[2]} × ${l[2]}, stride ${l[3]}, padding ${l[4]}`, `(${c}, ${n}, ${n})`, t]); } else if (l[0] === "p") { if (ph) { loi = "Đã trải phẳng thì không gộp được nữa."; break; } const m = CNN.co(n, l[1], 0, l[1]); if (m < 1) { loi = `Bản đồ chỉ còn ${n} × ${n}, không gộp ${l[1]} × ${l[1]} được.`; break; } n = m; B.push([`MaxPool2d ${l[1]} × ${l[1]}`, `(${c}, ${n}, ${n})`, 0]); } else if (l[0] === "f") { if (ph) { loi = "Mạng đã trải phẳng rồi."; break; } ph = c * n * n; B.push(["Flatten", `(${vn(ph)})`, 0]); } else { if (!ph) { loi = "Phải thêm lớp trải phẳng trước khi dùng lớp kết nối đầy đủ."; break; } const t = (ph + 1) * l[1]; T += t; ph = l[1]; B.push([`Linear, ${vn(l[1])} nơ-ron`, `(${vn(ph)})`, t]); } } return [B, loi, T]; }
    function code() { let [n, c] = v, ph = 0; const S = [], cuoi = L.length - 1; L.forEach((l, i) => { if (l[0] === "c") { S.push(`nn.Conv2d(${c}, ${l[1]}, ${l[2]}${l[3] > 1 ? `, stride=${l[3]}` : ""}${l[4] ? `, padding=${l[4]}` : ""})`, "nn.ReLU()"); n = CNN.co(n, l[2], l[4], l[3]); c = l[1]; } else if (l[0] === "p") { S.push(`nn.MaxPool2d(${l[1]})`); n = CNN.co(n, l[1], 0, l[1]); } else if (l[0] === "f") { S.push("nn.Flatten()"); ph = c * n * n; } else { S.push(`nn.Linear(${ph}, ${l[1]})`); ph = l[1]; if (i < cuoi) S.push("nn.ReLU()"); } }); return `import torch\nimport torch.nn as nn\n\nmodel = nn.Sequential(\n${S.map((x) => "    " + x + ",").join("\n")}\n)\n\nx = torch.zeros(1, ${v[1]}, ${v[0]}, ${v[0]})     # một ảnh giả để thử kích thước\nprint(model(x).shape)\nprint(sum(p.numel() for p in model.parameters()), "tham số")\n`; }
    function ve(loi) { const [B, , T] = tinh(); $("#xm-b").innerHTML = `<table class="so"><tr><th>Lớp</th><th>Hình dạng đầu ra</th><th>Tham số</th></tr>${B.map((r) => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td class="num">${vn(r[2])}</td></tr>`).join("")}<tr><td><b>Tổng</b></td><td></td><td class="num">${vn(T)}</td></tr></table>`; $("#xm-c").textContent = code(); const m = B.slice().sort((a, b) => b[2] - a[2])[0]; say($("#xm-say"), loi || (T ? `Lớp nặng nhất: ${m[0]}, chiếm ${vn((m[2] / T) * 100)}% số tham số.` : "Thêm lớp đầu tiên."), loi ? "no" : ""); }
    $("#xm-k").onchange = o; $("#xm-x").onclick = () => { L.pop(); ve(); };
    $("#xm-t").onclick = () => { const k = $("#xm-k").value, g = (i, a, b) => Math.max(a, Math.min(b, Math.round(+($("#xm-" + i) || {}).value) || a)); L.push(k === "c" ? ["c", g("n", 1, 512), g("kk", 1, 11), g("s", 1, 4), g("p", 0, 5)] : k === "p" ? ["p", g("kk", 2, 4)] : k === "f" ? ["f"] : ["d", g("n", 1, 4096)]); const l = tinh()[1]; if (l) L.pop(); ve(l); };
    chep($("#xm-cp"), code); o(); ve();
  });

  part(function () {
    let A, k = "max"; const moi = () => { A = [...Array(4)].map(() => [...Array(4)].map(() => rand(-6, 9))); ve(); };
    function ve() { const R = A.map((r) => r.map((v) => Math.max(0, v))), G = CNN.gop(R, 2, k === "tb"), o = ["#ebe8fa", "#fdebd9", "#d3efdf", "#f9e3ec"], mau = (v, i, j) => o[(i >> 1) * 2 + (j >> 1)]; $("#gp-a").innerHTML = luoi(A, { mau: (v) => (v < 0 ? "#f9d9d3" : "#fff") }); $("#gp-r").innerHTML = luoi(R, { mau }); $("#gp-o").innerHTML = luoi(G, { mau: (v, i, j) => o[i * 2 + j] }); const am = A.flat().filter((v) => v < 0).length; say($("#gp-s"), `${am} số âm thành 0. Ô tím: ${k === "tb" ? `(${[R[0][0], R[0][1], R[1][0], R[1][1]].join(" + ")}) / 4` : `số lớn nhất của ${[R[0][0], R[0][1], R[1][0], R[1][1]].join(", ")}`} = ${so(G[0][0])}. Từ 16 số còn 4 số.`); }
    nut($("#gp-m"), [["max", "Gộp lớn nhất"], ["tb", "Gộp trung bình"]], k, (v) => { k = v; if (A) ve(); }); $("#gp-k").onclick = moi; moi();
  });

  part(function () {
    let x = null, im = 3; const L = $("#cm-l");
    const nhom = (ten, a, C, n, px) => `<h4 style="margin:.9rem 0 .35rem">${ten}</h4><div class="hang" style="gap:.5rem" data-n="${n}" data-c="${C}">${[...Array(C)].map(() => `<canvas class="px" style="width:${px}px"></canvas>`).join("")}</div>`;
    const k = viet($("#cm-c"), (v) => {
      x = v; to($("#cm-v"), hang(x || new Float32Array(784), 28, 28)); if (!x) { $("#cm-p").innerHTML = ""; L.innerHTML = ""; return say($("#cm-s"), "Viết một chữ số vào khung đen."); }
      const r = CNN.chay(W, x), i = r.p.indexOf(Math.max(...r.p)), lop = [["Tích chập 1 và ReLU: 6 bản đồ 24 × 24", r.c1, 6, 24, 84], ["Gộp: 6 bản đồ 12 × 12", r.p1, 6, 12, 84], ["Tích chập 2 và ReLU: 16 bản đồ 8 × 8", r.c2, 16, 8, 52], ["Gộp: 16 bản đồ 4 × 4, trải phẳng thành 256 số", r.p2, 16, 4, 52]];
      L.innerHTML = lop.map((l) => nhom(...l)).join(""); $$(".hang", L).forEach((h, q) => { const [, a, C, n] = lop[q], m = Math.max(...a) || 1; $$("canvas", h).forEach((c, j) => to(c, hang(a, n, n, j * n * n), (v) => v / m)); });
      $("#cm-p").innerHTML = thanh(r.p.map((v, j) => ["Số " + j, v, vn(v * 100, 1) + "%", j !== i])); const t = r.p.filter((v) => v > 0.1).length;
      say($("#cm-s"), `Mạng đọc là số ${i}. ` + (t > 1 ? "Có hơn một lớp trên 10%, mạng đang phân vân." : "Các lớp khác gần bằng 0.") + " Ở bản đồ đầu, mỗi bộ lọc sáng lên ở một kiểu nét riêng.");
    });
    $("#cm-x").onclick = k.xoa; $("#cm-m").onclick = () => k.dat(mau((im = (im + 7) % MANG.mau.length))); k.dat(mau(im));
  });

  part(function () {
    const L = [["Tích chập 1", 3, 96, 11, 4, 0], ["Gộp 3 × 3, bước 2"], ["Tích chập 2", 96, 256, 5, 1, 2], ["Gộp 3 × 3, bước 2"], ["Tích chập 3", 256, 384, 3, 1, 1], ["Tích chập 4", 384, 384, 3, 1, 1], ["Tích chập 5", 384, 256, 3, 1, 1], ["Gộp 3 × 3, bước 2"]]; let n = 227, c = 3, T = 0; const R = [["Ảnh vào", "", "227 × 227 × 3", 0]];
    L.forEach((l) => { if (l.length === 1) { n = CNN.co(n, 3, 0, 2); R.push([l[0], "", `${n} × ${n} × ${c}`, 0]); } else { const t = (l[3] * l[3] * l[1] + 1) * l[2]; n = CNN.co(n, l[3], l[5], l[4]); c = l[2]; T += t; R.push([l[0], `${l[2]} bộ lọc ${l[3]} × ${l[3]}, stride ${l[4]}, padding ${l[5]}`, `${n} × ${n} × ${c}`, t]); } });
    let v = n * n * c; [4096, 4096, 1000].forEach((m, i) => { const t = (v + 1) * m; T += t; R.push([`Kết nối đầy đủ ${i + 1}`, `${vn(v)} vào`, vn(m), t]); v = m; });
    $("#al-b").innerHTML = `<table class="so"><tr><th>Lớp</th><th>Thông số</th><th>Đầu ra</th><th>Tham số</th></tr>${R.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="num">${r[2]}</td><td class="num">${vn(r[3])}</td></tr>`).join("")}<tr><td><b>Tổng</b></td><td></td><td></td><td class="num">${vn(T)}</td></tr></table>`;
  });

  part(function () {
    const MA = { "Cạnh dọc": "doc", "Cạnh ngang": "ngang", "Làm mờ": "mo", "Mọi đường viền": "vien" };
    const anh = (c) => `<img class="px" src="${c.toDataURL()}" alt="" style="width:min(44%,190px);image-rendering:pixelated;border:1px solid var(--line);border-radius:6px;margin:.3rem .5rem .3rem 0">`;
    deck($("#g-boloc"), "boloc", "Sáu cặp ảnh. Bên trái là ảnh vào, bên phải là kết quả sau một bộ lọc 3 × 3 và ReLU.", () => { const Q = KPDL[35].boloc, c1 = Object.keys(CANH), D = []; c1.forEach((c) => Q.forEach((q) => D.push([c, q]))); return UI.shuffle(D).slice(0, 6).map(([c, q]) => { const A = canh(c), a = document.createElement("canvas"), b = document.createElement("canvas"); to(a, A); const L = LOC[MA[q.a]]; ketqua(b, A, L[1], L[2], 1); return { id: q.id, a: q.a, why: q.why, q: `<span style="display:block">${anh(a)}${anh(b)}</span>Bộ lọc nào đã được dùng?` }; }); }, Object.keys(MA));
  });
  part(() => bo("lop", "Sáu việc trong một mạng CNN. Việc nào do lớp nào làm?", 6, ["Tích chập", "Hàm kích hoạt", "Gộp", "Kết nối đầy đủ"]));
  part(() => phieu("chaptay", () => {
    const A = [...Array(4)].map(() => [...Array(4)].map(() => rand(0, 5))), K = pick([LOC.doc[1], LOC.ngang[1], LOC.net[1], [[1, 0, -1], [0, 2, 0], [-1, 0, 1]], [[0, 1, 0], [1, -4, 1], [0, 1, 0]]]), O = CNN.tich(A, K), i = [[0, 0], [0, 1], [1, 0], [1, 1]], m = Math.min(...O.flat());
    return { de: `<div class="hang"><div><h4>Ảnh 4 × 4</h4>${luoi(A)}</div><div><h4>Bộ lọc 3 × 3</h4>${luoi(K, { mau: () => "#fde3c8" })}</div></div><p>Stride 1, không đệm. Kết quả là bản đồ 2 × 2.</p>`,
      items: [...i.map(([a, b]) => ({ id: `chaptay-${a}${b}`, n: `Ô hàng ${a + 1}, cột ${b + 1}`, v: O[a][b], d: 0 })), { id: "chaptay-r", n: "Ô nhỏ nhất, sau khi qua ReLU", v: Math.max(0, m), d: 0 }],
      why: `<p>Bản đồ: ${O.map((r) => r.join(" ; ")).join(" / ")}. Với mỗi ô, nhân chín cặp số rồi cộng. ReLU đổi số âm thành 0, số dương giữ nguyên.</p>` };
  }));
  part(() => phieu("kichthuoc", () => {
    const [n, k, p, s] = pick([[32, 5, 0, 1], [64, 3, 1, 1], [28, 3, 0, 1], [64, 5, 2, 2], [96, 7, 3, 2], [32, 3, 1, 1]]), c = pick([1, 3]), f = pick([8, 16, 32]), m = CNN.co(n, k, p, s), t = (k * k * c + 1) * f, g = Math.floor(m / 2), v = g * g * f, d = pick([10, 64, 4]);
    return { de: `<p>Ảnh vào ${n} × ${n}, ${c} kênh. Mạng gồm <code>Conv2d(${c}, ${f}, ${k}, stride=${s}, padding=${p})</code>, <code>MaxPool2d(2)</code>, <code>Flatten()</code>, <code>Linear(?, ${d})</code>.</p>`,
      items: [{ id: "kichthuoc-m", n: "Cạnh bản đồ sau tích chập", v: m, d: 0 }, { id: "kichthuoc-t", n: "Số tham số của lớp tích chập", v: t, d: 0 }, { id: "kichthuoc-g", n: "Cạnh bản đồ sau gộp", v: g, d: 0 }, { id: "kichthuoc-v", n: "Số thay cho dấu ? ở lớp Linear", v, d: 0 }, { id: "kichthuoc-d", n: "Số tham số của lớp Linear", v: (v + 1) * d, d: 0 }],
      why: `<p>⌊(${n} + 2·${p} − ${k})/${s}⌋ + 1 = ${m}. Tham số (${k}·${k}·${c} + 1)·${f} = ${vn(t)}. Gộp: ${m} thành ${g}. Trải phẳng ${f}·${g}·${g} = ${vn(v)}. Linear: (${vn(v)} + 1)·${d} = ${vn((v + 1) * d)}.</p>` };
  }));
  part(() => phieu("pooltay", () => {
    const A = [...Array(4)].map(() => [...Array(4)].map(() => rand(-9, 12))), R = A.map((r) => r.map((v) => Math.max(0, v))), G = CNN.gop(R, 2), T = CNN.gop(R, 2, 1);
    return { de: `<p>Bản đồ 4 × 4 sau tích chập. Cho qua ReLU rồi gộp 2 × 2, bước 2.</p>${luoi(A)}`,
      items: [{ id: "pooltay-a", n: "Gộp lớn nhất, ô trên bên trái", v: G[0][0], d: 0 }, { id: "pooltay-b", n: "Gộp lớn nhất, ô dưới bên phải", v: G[1][1], d: 0 }, { id: "pooltay-c", n: "Gộp trung bình, ô trên bên phải", v: T[0][1] }, { id: "pooltay-d", n: "Gộp trung bình, ô dưới bên trái", v: T[1][0] }],
      why: `<p>Sau ReLU: ${R.map((r) => r.join(" ; ")).join(" / ")}. Lớn nhất: ${G.map((r) => r.join(" ; ")).join(" / ")}. Trung bình: ${T.map((r) => r.map(so).join(" ; ")).join(" / ")}. Nhớ đổi số âm thành 0 trước khi lấy trung bình.</p>` };
  }));
  part(() => May.bai($("#g-pycnn"), "pycnn", () => draw("pycnn", KPDL[35].pycnn, 1)[0]));
  part(() => ontap(10, [
    () => { const k = pick([3, 5]), c = pick([1, 3]), f = pick([8, 16, 32]), t = (k * k * c + 1) * f; return cauSo("ontap-s1", `nn.Conv2d(${c}, ${f}, ${k}) có bao nhiêu tham số, tính cả bias?`, vn(t), [vn(k * k * c * f), vn(k * k * f), vn((k * c + 1) * f), vn(t * 2)], `(${k}·${k}·${c} + 1)·${f} = ${vn(t)}.`); },
    () => { const [n, k, p, s] = pick([[224, 7, 3, 2], [64, 5, 0, 1], [227, 11, 0, 4], [32, 3, 1, 2]]), m = CNN.co(n, k, p, s); return cauSo("ontap-s2", `Ảnh ${n} × ${n}, bộ lọc ${k} × ${k}, padding ${p}, stride ${s}. Cạnh đầu ra là bao nhiêu?`, String(m), [m + 1, n - k + 1, m - 1, m * 2].map(String), `⌊(${n} + ${2 * p} − ${k})/${s}⌋ + 1 = ${m}.`); },
  ]));
})();
