(function () {
  "use strict";
  const { $, $$, vn, chapter, draw, part } = UI, { MAU, rand, pick, esc, say, nut, truot, thanh, phieu, bo, ontap, cauSo, chep, vong, xep } = CNS, L = LLM, B = KPDL[36];
  chapter(36);
  const ten = (i) => L.D[i].split("\n")[0], TEP = fetch("../du-lieu/quy-che-mau.txt").then((r) => r.text()).then((t) => { May.nap("quy-che-mau.txt", t); return t; }), n2 = (v) => vn(v, 2), mem = (z, T) => { const m = Math.max(...z), e = z.map((v) => Math.exp((v - m) / T)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
  /* Chấm tay 12 câu trả lời đã lưu: [không RAG, có RAG] */
  const CHAM = [["Chung chung, số ngày tự nghĩ ra.", "Từ chối nhầm. Điều 3 có đáp án nhưng không nằm trong ba đoạn."], ["Lời khuyên chung, không có thời hạn.", "Đúng theo Điều 4."], ["Không có con số.", "Đúng theo Điều 6, dù câu hỏi không dùng chữ \"phúc khảo\"."], ["Không có con số của trường.", "Đúng theo Điều 9."], ["Khoảng 120 đến 180, không biết trường nào.", "Đúng theo Điều 12."], ["Nói nước đôi.", "Đúng theo Điều 2."], ["Nói về chính sách chung.", "Từ chối nhầm. Điều 7 đã nằm trong ba đoạn nhưng mô hình không nhận ra học bổng là tiền thưởng."], ["Bịa. Không có Hiến pháp năm 1989.", "Đúng nhưng mới nêu một phần."], ["Sai: ngưỡng 3,0 không có trong quy chế.", "Đúng theo Điều 8."], ["Bịa: IELTS không đổi cách chấm như vậy.", "Từ chối nhầm. Điều 10 đã nằm trong ba đoạn."], ["Con số tự nghĩ ra.", "Đúng: quy chế không nói về ký túc xá."], ["Bịa hoàn toàn: nhầm sang thuế và luật sư.", "Đúng theo Điều 6."]], TOT = [0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1];

  part(function () { nut($("#h-q"), [[11, L.Q[11]], [3, L.Q[3]], [10, L.Q[10]]], 11, (i) => { $("#h-a").textContent = L.A[i][0]; $("#h-b").textContent = L.A[i][1]; $("#h-s").textContent = { 11: "Bên trái nói rất trôi chảy về một chuyện không liên quan.", 3: "Bên phải có con số cụ thể và chỉ ra đoạn [1].", 10: "Quy chế không nói về ký túc xá. Từ chối ở đây là câu trả lời đúng." }[i]; }); });

  part(function () {
    const M = "sinh viên đại học huế học ở nhiều nơi. sinh viên kinh tế học thống kê và học máy. sông hương chảy qua thành phố huế. thành phố huế có mưa nhiều vào mùa đông. mùa đông ở huế mưa nhiều và trời lạnh. sinh viên thích ngồi quán cà phê bên sông hương. quán cà phê ở huế mở cửa từ sáng sớm. học máy cần nhiều dữ liệu và nhiều thời gian. dữ liệu tốt thì mô hình tốt. mô hình học máy đoán kết quả từ dữ liệu. mô hình ngôn ngữ đoán từ tiếp theo.";
    const v = $("#bg-v"); v.value = M; let G, C; const sach = (t) => t.toLowerCase().normalize("NFC").replace(/([.!?])/g, " . ").match(/[\p{L}\p{N}]+|\./gu) || [];
    const hoc = () => { const t = ["."].concat(sach(v.value)); G = new Map(); for (let i = 0; i + 1 < t.length; i++) { if (t[i + 1] === "." && t[i] === ".") continue; const m = G.get(t[i]) || new Map(); m.set(t[i + 1], (m.get(t[i + 1]) || 0) + 1); G.set(t[i], m); } C = ["."]; ve(); }, tiep = () => { const m = G.get(C.at(-1)); if (!m) return []; const s = [...m.values()].reduce((a, b) => a + b, 0); return [...m].map(([w, c]) => [w, c, c / s]).sort((a, b) => b[1] - a[1]); };
    function ve() {
      const K = tiep(), x = C.at(-1); $("#bg-c").innerHTML = C.length > 1 ? esc(C.slice(1).join(" ").replace(/ \./g, ".")) : '<span class="note">Chưa có chữ nào. Chọn một từ để mở đầu câu.</span>';
      $("#bg-k").innerHTML = K.length ? `<div class="xs">${K.slice(0, 7).map(([w, c, p]) => `<button type="button" data-w="${esc(w)}">${w === "." ? "(hết câu)" : esc(w)}</button><i style="width:${p * 100}%"></i><span class="num">${c} lần</span>`).join("")}</div>` : '<p class="note">Từ này chỉ xuất hiện ở cuối văn bản nên không có gì để đếm.</p>';
      $$("#bg-k button").forEach((b) => (b.onclick = () => { C.push(b.dataset.w); ve(); })); const r = [...G.values()].reduce((a, m) => a + m.size, 0);
      say($("#bg-s"), `Đã đếm ${vn(r)} cặp từ khác nhau. ` + (x === "." ? "Đây là các từ hay mở đầu câu." : `Sau "${esc(x)}" có ${K.length} lựa chọn. Mô hình không biết gì về các từ trước "${esc(x)}".`));
    }
    v.oninput = hoc; $("#bg-x").onclick = () => { C = ["."]; ve(); }; $("#bg-t").onclick = () => { for (let i = 0; i < 12; i++) { const K = tiep(); if (!K.length) break; let r = Math.random(), j = 0; while (j < K.length - 1 && (r -= K[j][2]) > 0) j++; C.push(K[j][0]); } ve(); }; hoc();
  });

  part(function () {
    const Y = ["Câu tiếng Việt này có 11 tiếng nhưng thành 17 token.", "Cùng ý với câu trên. Tiếng Anh dài 13 từ, cũng 17 token.", "\"Đại\" và \"học\" gặp nhiều nên mỗi chữ là một token. \"Trường\" viết hoa ở đầu câu bị tách đôi.", "Bỏ dấu không làm số token giảm đáng kể, mà mất nghĩa.", "Mỗi chữ số là một token riêng. Con số dài vì thế tốn token và mô hình dễ tính nhầm.", "Mô hình thấy \"Str\", \"aw\", \"berry\", không thấy từng chữ cái. Vì vậy câu hỏi đếm chữ r dễ bị trả lời sai.", "Từ ít gặp bị cắt vụn hơn từ hay gặp."];
    nut($("#tk-q"), L.TK.map((t, i) => [i, t[0].length > 34 ? t[0].slice(0, 32) + "..." : t[0]]), 0, (i) => { const [s, P] = L.TK[i], n = P.reduce((a, p) => a + p[1], 0); $("#tk-r").innerHTML = P.map((p) => `<span class="the">${esc(p[0])}</span>`).join(""); say($("#tk-s"), `<p>${n} token, ${s.split(" ").length} cụm cách nhau bởi dấu cách.</p><p>${Y[i]}</p>`); });
  });

  part(function () {
    let a = 20; const X = (i) => 46 + L.P[i][0] * 460, Y = (i) => 22 + L.P[i][1] * 350;
    /* Chỗ đặt nhãn: thử trên, dưới, phải, trái, chọn chỗ ít đè lên nhãn và chấm khác nhất */
    const O = L.w.map((_, i) => [X(i) - 5, Y(i) - 5, 10, 10]), N = L.w.map((w, i) => { const r = w.length * 6.6, c = [[0, -10, "middle"], [0, 20, "middle"], [10, 5, "start"], [-10, 5, "end"]].map(([x, y, t]) => { const h = [X(i) + x - (t === "middle" ? r / 2 : t === "end" ? r : 0), Y(i) + y - 11, r, 14], d = O.reduce((s, o, j) => s + (j === i ? 0 : Math.max(0, Math.min(h[0] + h[2], o[0] + o[2]) - Math.max(h[0], o[0])) * Math.max(0, Math.min(h[1] + h[3], o[1] + o[3]) - Math.max(h[1], o[1]))), 0) + (h[0] < 0 || h[0] + r > 560 || h[1] < 0 ? 999 : 0); return { x, y, t, h, d }; }).sort((p, q) => p.d - q.d)[0]; O.push(c.h); return c; });
    function ve() {
      const s = L.w.map((_, i) => i).filter((i) => i !== a).sort((x, y) => L.C[a][y] - L.C[a][x]), g = s.slice(0, 3);
      $("#nv-v").innerHTML = `<svg viewBox="0 0 560 400" role="group" aria-label="Bản đồ 29 từ">${g.map((i) => `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(i)}" y2="${Y(i)}" stroke="#d9701a" stroke-width="1.6"/>`).join("")}${L.w.map((w, i) => `<g data-i="${i}" tabindex="0" role="button" style="cursor:pointer" aria-label="${w}"><circle cx="${X(i)}" cy="${Y(i)}" r="18" fill="transparent"/><circle cx="${X(i)}" cy="${Y(i)}" r="${i === a ? 8 : 5.5}" fill="${i === a ? "#d9701a" : MAU[[0, 2, 3, 4, 5][L.g[i] % 5]]}"/><text x="${X(i) + N[i].x}" y="${Y(i) + N[i].y}" text-anchor="${N[i].t}" font-size="13" font-weight="${i === a ? 700 : 400}" fill="#17233d">${w}</text></g>`).join("")}</svg>`;
      $$("#nv-v g").forEach((e) => { const f = () => { a = +e.dataset.i; ve(); }; e.onclick = f; e.onkeydown = (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); f(); $(`#nv-v g[data-i="${a}"]`).focus(); } }; });
      const d = [...s.slice(0, 5), ...s.slice(-3)]; $("#nv-k").innerHTML = `<p class="f">Cosin với "${L.w[a]}"</p>` + thanh(d.map((i, k) => [L.w[i], (L.C[a][i] - 0.5) * 2, n2(L.C[a][i]), k > 4]));
      say($("#nv-s"), `Gần nhất là "${L.w[s[0]]}" (${n2(L.C[a][s[0]])}), xa nhất là "${L.w[s.at(-1)]}" (${n2(L.C[a][s.at(-1)])}). Với mô hình này, cả hai từ không liên quan cũng có cosin trên 0,5, nên chỉ dùng để so hơn kém, không đọc như phần trăm.`);
    } ve();
  });

  part(function () {
    const TU = { meo: ["mèo", [2, 0.5]], uong: ["uống", [0.2, -1.6]], sua: ["sữa", [0.4, 2]], vi: ["vì", [-1.6, -0.6]], da: ["đã", [-1.4, 1]] }, K = Object.keys(TU), CAU = { no: ["no", "Con mèo không uống sữa vì nó đã no", [2.2, -0.2]], chua: ["chua", "Con mèo không uống sữa vì nó đã chua", [-0.1, 2.3]] }; let q = [1, 1], cau = "no";
    const X = (v) => 200 + v * 64, Y = (v) => 180 - v * 56, H = $("#cy-c");
    function trong() { const s = K.map((k) => (TU[k][1][0] * q[0] + TU[k][1][1] * q[1]) / Math.SQRT2); return [s, mem(s, 1)]; }
    const mui = (v, m, d) => { const x = X(v[0]), y = Y(v[1]), a = Math.atan2(y - 180, x - 200), f = (k, r) => `${x + r * Math.cos(a + k)},${y + r * Math.sin(a + k)}`; return `<line x1="200" y1="180" x2="${x}" y2="${y}" stroke="${m}" stroke-width="${d}"/><polygon points="${f(0, 9)} ${f(2.4, 9)} ${f(-2.4, 9)}" fill="${m}"/>`; };
    function hinh(w) { H.innerHTML = `<svg viewBox="0 0 400 360" style="touch-action:none" role="img" aria-label="Vector khóa của năm từ và vector truy vấn của từ nó"><path d="M10 180H390M200 10V350" stroke="#cfd8e6"/>${K.map((k, i) => mui(TU[k][1], "#5b4bc4", (1.5 + w[i] * 7).toFixed(1)) + `<text x="${X(TU[k][1][0])}" y="${Y(TU[k][1][1]) + (TU[k][1][1] < 0 ? 26 : -14)}" text-anchor="middle" font-size="15" fill="#17233d">${TU[k][0]}</text>`).join("")}${mui(q, "#d9701a", 3)}<circle id="cy-n" cx="${X(q[0])}" cy="${Y(q[1])}" r="15" fill="#d9701a" fill-opacity=".25" stroke="#d9701a" stroke-width="2" tabindex="0" role="button" aria-label="Kéo truy vấn, hoặc dùng phím mũi tên" style="cursor:grab"/><text x="${Math.max(50, Math.min(350, X(q[0]) + 46 * Math.cos(Math.atan2(Y(q[1]) - 180, X(q[0]) - 200))))}" y="${Y(q[1]) + 5 + 34 * Math.sin(Math.atan2(Y(q[1]) - 180, X(q[0]) - 200))}" text-anchor="middle" font-size="14" font-weight="600" fill="#a84f08">q của "nó"</text></svg>`; }
    const kep = (v) => Math.max(-2.6, Math.min(2.6, v)); let keo = false;
    H.addEventListener("pointerdown", (e) => { keo = true; try { H.setPointerCapture(e.pointerId); } catch (x) {} di(e); }); H.addEventListener("pointermove", (e) => { if (keo) di(e); }); ["pointerup", "pointercancel"].forEach((t) => H.addEventListener(t, () => (keo = false)));
    function di(e) { const r = H.getBoundingClientRect(), s = 400 / r.width; q = [kep(((e.clientX - r.left) * s - 200) / 64), kep((180 - (e.clientY - r.top) * s) / 56)]; ve(); }
    H.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[e.key]; if (!d) return; e.preventDefault(); q = [kep(q[0] + d[0]), kep(q[1] + d[1])]; ve(); $("#cy-n").focus(); });
    function ve() { const [s, w] = trong(), i = w.indexOf(Math.max(...w)); hinh(w); $("#cy-t").innerHTML = CAU[cau][1].replace("nó", "<mark>nó</mark>"); $("#cy-b").innerHTML = thanh(K.map((k, j) => [TU[k][0], w[j], vn(w[j] * 100) + "%", j !== i])); const d = (cau === "no" && K[i] === "meo") || (cau === "chua" && K[i] === "sua"); say($("#cy-s"), `<p>Điểm của "${TU[K[i]][0]}": (${n2(q[0])}·${n2(TU[K[i]][1][0])} + ${n2(q[1])}·${n2(TU[K[i]][1][1])}) / √2 = ${n2(s[i])}.</p><p>"nó" đang dựa nhiều nhất vào "${TU[K[i]][0]}". ${d ? "Hợp nghĩa với câu này." : `Với câu này, "nó" phải chỉ ${cau === "no" ? "con mèo" : "sữa"}. Kéo mũi tên cam về phía đó.`}</p>`, d ? "ok" : ""); }
    nut($("#cy-m"), [["no", "... vì nó đã no"], ["chua", "... vì nó đã chua"]], cau, (v) => { cau = v; ve(); });
  });

  part(function () {
    let c = Object.keys(L.LP)[1], dem = null; const T = truot("nd-t", (v) => (v ? vn(v / 10, 1) : "0, luôn lấy cao nhất"), () => { dem = null; ve(); }), K = truot("nd-k", (v) => (v > 11 ? "tắt" : v + " token"), () => { dem = null; ve(); }), P = truot("nd-p", (v) => (v > 99 ? "tắt" : vn(v / 100, 2)), () => { dem = null; ve(); });
    const xs = () => { const z = L.LP[c].map((x) => x[1]), t = T() / 10; let p = t ? mem(z, t) : z.map((v, i) => +(i === 0)); let s = 0; p = p.map((v, i) => { const g = i < K() && s < P() / 100 - 1e-9; s += v; return g ? v : 0; }); s = p.reduce((a, b) => a + b, 0); return p.map((v) => v / s); }, boc = (p) => { let r = Math.random(), i = 0; while (i < p.length - 1 && (r -= p[i]) > 0) i++; return i; };
    function ve(chon) { const p = xs(); $("#nd-b").innerHTML = `<p class="dang">${esc(c)} <mark>${chon != null ? esc(L.LP[c][chon][0].trim()) : "..."}</mark></p>` + thanh(p.map((v, i) => [L.LP[c][i][0].trim().replace(/⏎/g, "") ? esc(L.LP[c][i][0].trim().replace(/⏎/g, " (xuống dòng)")) : "(xuống dòng)", v, (dem ? dem[i] + " lần" : vn(v * 100, 1) + "%"), v === 0])); const n = p.filter((v) => v > 0).length; if (chon == null && !dem) say($("#nd-s"), `Còn ${n} token có thể được chọn. ` + (n === 1 ? "Chạy bao nhiêu lần cũng ra một kết quả." : T() > 13 ? "Nhiệt độ cao làm các thanh gần bằng nhau, chữ lạ dễ lọt vào." : T() < 6 ? "Nhiệt độ thấp dồn xác suất về token đứng đầu." : "T = 1 là giữ nguyên xác suất của mô hình.")); }
    $("#nd-1").onclick = () => { dem = null; const i = boc(xs()); ve(i); say($("#nd-s"), `Bốc được "${esc(L.LP[c][i][0].trim())}". Bấm lại để xem có ra chữ khác không.`); };
    $("#nd-100").onclick = () => { const p = xs(); dem = p.map(() => 0); for (let i = 0; i < 100; i++) dem[boc(p)]++; ve(); say($("#nd-s"), `100 lần bốc ra ${dem.filter(Boolean).length} token khác nhau. Số lần xấp xỉ xác suất, mỗi đợt một khác.`); };
    nut($("#nd-q"), Object.keys(L.LP).map((k) => [k, k + " ..."]), c, (v) => { c = v; dem = null; ve(); });
  });

  part(function () {
    const q = $("#ss-q"); q.innerHTML = L.Q.map((x, i) => `<option value="${i}">${esc(x)}</option>`).join(""); const ve = () => { const i = +q.value, r = RAG.xepHang(L.S[i]).slice(0, 3); $("#ss-a").textContent = L.A[i][0]; $("#ss-b").textContent = L.A[i][1]; $("#ss-x").textContent = CHAM[i][0]; $("#ss-y").textContent = CHAM[i][1];
      $("#ss-d").innerHTML = r.map(([d, v], k) => `<div class="doan${d + 1 === L.T[i] ? "" : " hut"}"><p class="num">[${k + 1}] cosin ${n2(v)}${d + 1 === L.T[i] ? ", chứa đáp án" : ""}</p><p>${esc(L.D[d]).replace("\n", ". ")}</p></div>`).join(""); const co = r.some((x) => x[0] + 1 === L.T[i]);
      say($("#ss-s"), L.T[i] === 0 ? "Không đoạn nào có đáp án. Hệ thống tốt phải từ chối." : !co ? `Đáp án ở ${ten(L.T[i] - 1)}, không có trong ba đoạn trên. Hỏng ở khâu truy hồi.` : TOT[i] ? "Đoạn có đáp án đã được lấy ra và mô hình dùng đúng." : "Đoạn có đáp án đã được lấy ra, nhưng mô hình đọc không ra. Hỏng ở khâu sinh câu trả lời.", TOT[i] ? "ok" : "no"); }; q.onchange = ve; ve();
  });

  part(function () {
    let k = "dieu", vb = ""; const C = truot("cd-c", (v) => v + " từ", () => ve()), O = truot("cd-o", (v) => v + " từ", () => ve()), KHOA = "Sinh viên vắng quá 20% số tiết không được dự thi kết thúc học phần";
    function ve() { if (!vb) return; const e = $("#cd-o"); if (O() > C() / 2) O.dat(Math.floor(C() / 10) * 5); e.max = Math.min(60, Math.floor(C() / 10) * 5); $("#cd-t").style.opacity = k === "tu" ? 1 : 0.45; const D = RAG.cat(vb, { kieu: k, co: C(), chong: O() }), n = D.map((d) => d.chu.split(/\s+/).length), nguyen = D.some((d) => d.chu.replace(/\s+/g, " ").includes(KHOA));
      $("#cd-d").innerHTML = D.map((d, i) => { const t = d.chu.split(/\s+/); let h = d.lap ? `<span class="lap">${esc(t.slice(0, d.lap).join(" "))}</span> ${esc(t.slice(d.lap).join(" "))}` : esc(d.chu).replace(/\n/g, "<br>"); return `<div class="doan"><p class="num">Đoạn ${i + 1}, ${n[i]} từ</p><p>${h}</p></div>`; }).join("");
      say($("#cd-s"), `<p>${D.length} đoạn, dài ${Math.min(...n)} đến ${Math.max(...n)} từ, tổng cộng ${vn(n.reduce((a, b) => a + b, 0))} từ.</p><p>${nguyen ? "Câu về cấm thi ở Điều 3 còn nguyên trong một đoạn." : "Câu về cấm thi ở Điều 3 bị cắt đôi: không đoạn nào chứa trọn câu. Tăng chồng lấn, đổi cỡ đoạn hoặc cắt theo Điều."}${k === "tu" && O() ? " Phần tô cam là phần lặp lại từ đoạn trước." : ""}</p>`, nguyen ? "" : "no"); }
    nut($("#cd-k"), [["dieu", "Cắt theo Điều"], ["tu", "Cắt theo số từ"]], k, (v) => { k = v; ve(); }); TEP.then((t) => { vb = t; ve(); });
  });

  const TF = RAG.tfidf(L.D, 1), BM = RAG.bm25(L.D), CACH = { bm: ["Theo chữ (BM25)", (q) => BM(q)], tf: ["Theo chữ (TF-IDF)", (q) => TF(q)], ve: ["Theo nghĩa (vector)", (q, i) => (i < 0 ? null : L.S[i])], lai: ["Tìm lai", (q, i) => (i < 0 ? null : RAG.lai(BM(q), L.S[i]))] };

  part(function () {
    const s = $("#th-q"), g = $("#th-g"); let c = "ve", lenh = ""; s.innerHTML = L.Q.map((x, i) => `<option value="${i}">${esc(x)}</option>`).join(""); const K = truot("th-k", (v) => v, () => ve());
    function ve() {
      const tu = g.value.trim(), q = tu || L.Q[+s.value], i = tu ? L.Q.indexOf(tu) : +s.value; $$("#th-c .btn").forEach((b, j) => (b.disabled = i < 0 && j > 1)); let x = CACH[c][1](q, i), ghi = ""; if (!x) { x = CACH.bm[1](q); ghi = "Câu tự gõ chưa có vector tính sẵn nên đang tìm theo BM25. "; }
      const H = RAG.xepHang(x), lay = H.slice(0, K()).filter((h) => h[1] > 0), m = new Set(RAG.tach(q)), to = (t) => esc(t).replace(/[\p{L}\p{N}]+/gu, (w) => (c !== "ve" && m.has(w.toLowerCase().normalize("NFC")) ? `<mark>${w}</mark>` : w)), T = i >= 0 ? L.T[i] : -1;
      $("#th-d").innerHTML = H.slice(0, 6).map(([d, v], h) => `<div class="doan${h < lay.length ? "" : " hut"}"><p class="num">hạng ${h + 1}, điểm ${vn(v, c === "lai" ? 4 : 2)}${d + 1 === T ? ", chứa đáp án" : ""}</p><p>${h < lay.length ? to(L.D[d]).replace("\n", ". ") : esc(ten(d)) + (v > 0 ? "" : " (không khớp chữ nào)")}</p></div>`).join("");
      const hg = H.findIndex((h) => h[0] + 1 === T) + 1; say($("#th-s"), ghi + (T < 0 ? `Lấy ${lay.length} đoạn.` : T === 0 ? "Quy chế không có đáp án cho câu này, nên đoạn nào lấy về cũng lạc đề. Câu lệnh phải cho phép từ chối." : hg <= K() && H[hg - 1][1] > 0 ? `Trúng: đoạn chứa đáp án đứng hạng ${hg}.` : `Trượt: đoạn chứa đáp án đứng hạng ${hg}, ngoài ${K()} đoạn lấy về. Thử cách tìm khác hoặc tăng k.`), T > 0 ? (hg <= K() ? "ok" : "no") : "");
      const o = {}; $$("[data-o]").forEach((e) => (o[e.dataset.o] = e.checked)); lenh = ["Bạn là trợ lý giải đáp quy chế cho sinh viên. Trả lời ngắn gọn bằng tiếng Việt.", o.chi && "Chỉ dùng thông tin trong phần TÀI LIỆU để trả lời.", o.ng && "Cuối mỗi ý ghi số đoạn đã dùng, ví dụ [1].", o.tc && "Nếu TÀI LIỆU không có thông tin, trả lời: \"Tài liệu không nêu nội dung này.\"", "", "TÀI LIỆU:", lay.map(([d], h) => `[${h + 1}] ${L.D[d]}`).join("\n\n"), "", "CÂU HỎI: " + q].filter((x) => x !== false).join("\n"); $("#th-l").textContent = lenh;
    }
    nut($("#th-c"), Object.keys(CACH).map((k) => [k, CACH[k][0]]), c, (v) => { c = v; ve(); }); s.onchange = () => { g.value = ""; ve(); }; g.oninput = ve; $$("[data-o]").forEach((e) => (e.onchange = ve)); chep($("#th-cp"), () => lenh); ve();
  });

  part(function () {
    const I = L.Q.map((_, i) => i).filter((i) => L.T[i]), H = Object.fromEntries(Object.keys(CACH).map((k) => [k, I.map((i) => { const r = RAG.xepHang(CACH[k][1](L.Q[i], i)), h = r.findIndex((x) => x[0] + 1 === L.T[i]); return r[h][1] > 0 ? h + 1 : 99; })])), K = truot("dg-k", (v) => v, () => ve());
    function ve() { const k = K(), R = Object.keys(H).map((c) => [CACH[c][0], H[c].filter((h) => h <= k).length]); $("#dg-b").innerHTML = thanh(R.map(([t, n]) => [t, n / I.length, `${n}/${I.length}`])); $("#dg-t").innerHTML = `<table class="so nho"><tr><th>Hạng của đoạn đúng</th>${Object.keys(H).map((c) => `<th>${CACH[c][0].replace(/.*\((.*)\)/, "$1")}</th>`).join("")}</tr>${I.map((i, j) => `<tr><td>${esc(L.Q[i])}</td>${Object.keys(H).map((c) => `<td class="num" style="background:${H[c][j] <= k ? "" : "#f9d9d3"}">${H[c][j] > 12 ? "không có" : H[c][j]}</td>`).join("")}</tr>`).join("")}</table>`; say($("#dg-s"), `Ô đỏ là trượt ở k = ${k}. Bộ thử có ${I.length} câu, lệch một câu đã là 9 điểm phần trăm, nên chưa đủ để nói cách nào tốt hơn hẳn. Câu "Ký túc xá" không tính vì tài liệu không có đáp án.`); } ve();
  });

  part(() => bo("chon", "Sáu nhu cầu. Cách nào hợp nhất để bắt đầu?", 6, ["Câu lệnh tốt hơn", "RAG", "Tinh chỉnh", "Truy vấn CSDL"]));
  part(() => bo("loirag", "Sáu ca hỏng. Khâu nào gây ra?", 6, ["Tài liệu", "Cắt đoạn", "Truy hồi", "Sinh câu trả lời"]));
  part(() => vong($("#g-xep"), "xep", "Mỗi lượt có 2 quy trình bị xáo. Dùng mũi tên để xếp lại.", () => draw("xep", B.xep, 2).map(xep)));
  ["ragcat", "ragvec", "ragtim", "raglenh", "ragthu"].forEach((a) => part(() => May.bai($("#g-" + a), a, () => B[a][0])));
  part(() => phieu("cosin", () => {
    const v = () => [rand(1, 5), rand(0, 4), rand(-2, 3)], q = v(), a = v(), b = v(), t = (x, y) => x.reduce((s, c, i) => s + c * y[i], 0), d = (x) => Math.sqrt(t(x, x)), ca = t(q, a) / d(q) / d(a), cb = t(q, b) / d(q) / d(b);
    return { de: `<p>Câu hỏi q = (${q.join("; ")}). Đoạn A = (${a.join("; ")}). Đoạn B = (${b.join("; ")}).</p>`, items: [{ id: "cosin-t", n: "Tích vô hướng q·A", v: t(q, a), d: 0 }, { id: "cosin-q", n: "Độ dài |q|", v: d(q) }, { id: "cosin-a", n: "Độ dài |A|", v: d(a) }, { id: "cosin-1", n: "cos(q, A)", v: ca }, { id: "cosin-2", n: "cos(q, B)", v: cb }],
      why: `<p>q·A = ${q.map((x, i) => `${x}·${a[i]}`).join(" + ")} = ${t(q, a)}. |q| = ${n2(d(q))}, |A| = ${n2(d(a))}, cos(q, A) = ${n2(ca)}. Tương tự cos(q, B) = ${n2(cb)}. Đoạn ${ca >= cb ? "A" : "B"} được truy hồi trước.</p>` };
  }));
  part(() => phieu("chuy", () => {
    const q = [pick([1, 2]), pick([0, 1, 2])], K = [[2, 0], [0, 2], [1, 1]].map((k) => k.map((x) => x + pick([0, 0, 1]))), V = [rand(1, 9), rand(1, 9), rand(1, 9)], s = K.map((k) => (k[0] * q[0] + k[1] * q[1]) / Math.SQRT2), w = mem(s, 1), y = w.reduce((a, x, i) => a + x * V[i], 0);
    return { de: `<p>Truy vấn q = (${q.join("; ")}), số chiều d = 2. Ba từ có khóa và giá trị:</p><div class="scroll"><table class="nho" style="width:auto"><tr><th>Từ</th><th>k</th><th>v</th></tr>${K.map((k, i) => `<tr><td>${"ABC"[i]}</td><td class="num">(${k.join("; ")})</td><td class="num">${V[i]}</td></tr>`).join("")}</table></div><p>Điểm = q·k / √2, rồi qua softmax.</p>`,
      items: [{ id: "chuy-1", n: "Điểm của A", v: s[0] }, { id: "chuy-2", n: "Điểm của B", v: s[1] }, { id: "chuy-w", n: "Trọng số của A", v: w[0] }, { id: "chuy-v", n: "Trọng số của B", v: w[1] }, { id: "chuy-y", n: "Đầu ra: tổng trọng số · v", v: y }],
      why: `<p>Điểm: ${s.map(n2).join(" ; ")}. Lấy e mũ từng số rồi chia cho tổng: ${w.map(n2).join(" ; ")}. Đầu ra = ${w.map((x, i) => `${n2(x)}·${V[i]}`).join(" + ")} = ${n2(y)}.</p>` };
  }));
  part(() => phieu("nhietdo", () => {
    const z = pick([[3, 2, 1], [4, 2, 1], [2, 1, 0], [3, 2.5, 1]]), T = pick([0.5, 2]), t = pick([["nhà", "trong", "ngoài"], ["sữa", "trà", "nước"], ["Huế", "Hà Nội", "Đà Nẵng"]]), a = mem(z, 1), b = mem(z, T);
    return { de: `<p>Ba token có điểm: ${t.map((x, i) => `"${x}" ${vn(z[i], 1)}`).join(", ")}. Tính xác suất khi T = 1, rồi khi T = ${vn(T, 1)} (chia điểm cho T trước khi lấy e mũ).</p>`, items: [{ id: "nhietdo-1", n: `P("${t[0]}") khi T = 1`, v: a[0] }, { id: "nhietdo-2", n: `P("${t[2]}") khi T = 1`, v: a[2] }, { id: "nhietdo-3", n: `P("${t[0]}") khi T = ${vn(T, 1)}`, v: b[0] }, { id: "nhietdo-4", n: `P("${t[2]}") khi T = ${vn(T, 1)}`, v: b[2] }],
      why: `<p>T = 1: ${a.map(n2).join(" ; ")}. T = ${vn(T, 1)}: ${b.map(n2).join(" ; ")}. ${T < 1 ? "Nhiệt độ thấp dồn xác suất về token đầu." : "Nhiệt độ cao san đều xác suất."}</p>` };
  }));
  part(() => ontap(10, [
    () => { const n = pick([900, 1200, 2000]), co = pick([100, 120, 200]), ch = pick([20, 25]), b = co - ch, d = Math.ceil((n - co) / b) + 1; return cauSo("ontap-s1", `Tài liệu ${vn(n)} từ, cắt đoạn ${co} từ, chồng lấn ${ch} từ. Được bao nhiêu đoạn?`, String(d), [Math.ceil(n / co), d + 3, Math.ceil(n / ch), d - 2].map(String), `Mỗi đoạn sau tiến thêm ${b} từ: 1 + ⌈(${n} − ${co})/${b}⌉ = ${d}.`); },
    () => { const k = pick([3, 4, 5]), t = pick([250, 400]), h = pick([60, 100]), r = k * t + h + 300; return cauSo("ontap-s2", `Mỗi đoạn ${t} token, lấy k = ${k} đoạn, câu lệnh và câu hỏi ${h} token, chừa 300 token cho câu trả lời. Cửa sổ ngữ cảnh ít nhất bao nhiêu token?`, vn(r), [vn(k * t), vn(t + h + 300), vn(k * (t + h)), vn(r * 2)], `${k}·${t} + ${h} + 300 = ${vn(r)}.`); },
  ]));
})();
