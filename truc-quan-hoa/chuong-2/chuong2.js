(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part, COLORS } = UI, { rand, pick, say, hinh, ve, dung, vongs } = Chung;
  const B = window.KPDL[12], g = () => DuLieu.gauss(Math.random), CH = ["Đông Ba", "Kim Long", "Vỹ Dạ", "An Cựu", "Bến Ngự"];
  chapter(12);

  /* Đầu trang: cùng số liệu, lần lượt bốn loại biểu đồ */
  part(function () {
    const b = DuLieu.BO.quy, loai = [["cot", {}], ["duong", {}], ["thanh", { mode: "chong" }], ["vung", {}]]; let i = 0;
    const go = () => hinh($("#hero"), { type: loai[i][0], cols: b.cols, rows: loai[i][0] === "duong" || loai[i][0] === "vung" ? b.cols.slice(1).map((c, k) => [c, ...b.rows.slice(0, 4).map((r) => r[k + 1])]) : b.rows, x: 0, ys: [1, 2, 3, 4], o: { legend: "an", grid: false, xl: " ", yl: " ", ...loai[i][1] } }, { live: false, fit: 0.66 });
    go(); if (!matchMedia("(prefers-reduced-motion:reduce)").matches) setInterval(() => { if (document.hidden || scrollY > 700) return; i = (i + 1) % 4; go(); }, 2600);
  });

  part(() => Xuong.mount($("#thu"), { gon: true, bo: "quy" }));
  deck($("#g-chon"), "chon", `Mỗi lượt có 10 tình huống, rút ngẫu nhiên từ ${B.chon.length}.`, () => draw("chon", B.chon, 10));

  /* Diện tích hay bán kính */
  part(function () {
    const r = $("#bk-r"), go = () => { const k = +r.value, R = 34; $("#bk-o").textContent = vn(k, 1); const c = (x, a, m, t) => `<g><circle cx="${x}" cy="150" r="${a}" fill="${m}"/><text x="${x}" y="155" text-anchor="middle" fill="#fff" font-weight="600">${t}</text></g>`; const v = (t, q) => `<div><h4>${t}</h4><svg viewBox="0 0 360 300" style="width:100%;background:var(--tint);border-radius:10px">${c(60, R, "#0b6e75", "10")}${c(225, Math.min(R * q, 132), "#d9701a", vn(10 * k))}</svg></div>`; $("#bk-h").innerHTML = v("Diện tích tỉ lệ với số liệu (đúng)", Math.sqrt(k)) + v("Bán kính tỉ lệ với số liệu (sai)", k); say($("#bk-s"), `Số liệu gấp ${vn(k, 1)} lần. Hình bên trái có diện tích gấp ${vn(k, 1)} lần, hình bên phải gấp ${vn(k * k, 1)} lần.`); };
    r.oninput = go; go();
  });

  /* Histogram và mật độ */
  part(function () {
    let v; const moi = () => { v = [...Array(70)].map(() => 24 + g() * 3.2).concat([...Array(50)].map(() => 43 + g() * 4)).map((x) => Math.round(x * 10) / 10); };
    const go = () => { const n = +$("#hi-n").value, h = +$("#hi-h").value; $("#hi-no").textContent = n; $("#hi-ho").textContent = vn(h, 2) + " lần"; const lo = Math.min(...v), w = (Math.max(...v) - lo) / n, d = Array(n).fill(0); v.forEach((x) => d[Math.min(n - 1, Math.floor((x - lo) / w))]++); const k = BieuDo.kde(v, h);
      ve($("#hi-c"), [{ type: "bar", x: d.map((_, i) => lo + (i + 0.5) * w), y: d.map((c) => c / v.length / w), width: w, marker: { color: "#9cc9cd", line: { color: "#fff", width: 1 } }, hovertext: d.map((c, i) => `${vn(lo + i * w, 1)} đến ${vn(lo + (i + 1) * w, 1)} tuổi: ${c} khách`), hoverinfo: "text" }, { x: k.x, y: k.y, mode: "lines", line: { color: COLORS[1], width: 3 }, hoverinfo: "skip" }], { xaxis: { title: { text: "Tuổi của khách" } }, yaxis: { title: { text: "Mật độ" }, rangemode: "tozero" } }, 0.6);
      let dinh = 0; const mx = Math.max(...k.y); for (let i = 1; i < 199; i++) if (k.y[i] > k.y[i - 1] && k.y[i] >= k.y[i + 1] && k.y[i] > mx * 0.05) dinh++;
      say($("#hi-s"), (n < 5 ? "Quá ít khoảng: hai nhóm khách bị gộp làm một. " : n > 30 ? "Quá nhiều khoảng: cột cao thấp lung tung do ngẫu nhiên. " : "Hai nhóm khách hiện ra rõ, một quanh 24 tuổi và một quanh 43 tuổi. ") + `Đường mật độ đang có ${dinh} đỉnh.`); };
    ["#hi-n", "#hi-h"].forEach((s) => ($(s).oninput = go)); $("#hi-m").onclick = () => { moi(); go(); }; moi(); go();
  });

  /* Trò chơi 2: đoán r */
  vongs($("#g-doanr"), "doanr", "Có 6 biểu đồ phân tán. Kéo thanh trượt để đoán hệ số tương quan r từ −1 đến 1. Lệch dưới 0,05 được trọn điểm, lệch càng nhiều điểm càng ít, từ 0,5 trở lên thì không có điểm.", 6, () => Array.from({ length: 6 }, () => ({
    ve(k, xong) {
      const t = pick([-0.95, -0.8, -0.6, -0.35, 0, 0.3, 0.55, 0.75, 0.9]), x = [...Array(60)].map(g), y = x.map((v) => t * v + Math.sqrt(1 - t * t) * g()), r = BieuDo.fit(x.map((v, i) => [v, y[i]])).r;
      k.innerHTML = '<div class="two"><div class="hinh"></div><div><label class="f">Bạn đoán r = <output>0</output><input type="range" min="-1" max="1" step="0.05" value="0"></label><button class="btn main" type="button">Chốt</button></div></div>';
      ve(k.querySelector(".hinh"), [{ x, y, mode: "markers", marker: { size: 8, color: COLORS[0] }, hoverinfo: "skip" }], { xaxis: { showticklabels: false, title: { text: "x" } }, yaxis: { showticklabels: false, title: { text: "y" } } }, 0.7);
      const i = k.querySelector("input"), b = k.querySelector(".btn"); i.oninput = () => (k.querySelector("output").textContent = vn(+i.value, 2));
      b.onclick = () => { b.disabled = i.disabled = true; const e = Math.abs(+i.value - r), d = e <= 0.05 ? 1 : Math.max(0, 1 - (e - 0.05) / 0.45); xong(d, `r thật là ${vn(r, 2)}, bạn lệch ${vn(e, 2)}, được ${vn(d * 10, 1)}/10 cho câu này.`, "r-doan"); };
    },
  })));

  /* Bài tập 3: 9 số để tứ phân vị rơi đúng vào một giá trị */
  sheet($("#g-hopso"), "hopso", () => {
    const m = rand(40, 60), s = [-rand(18, 22), -rand(13, 16), -rand(8, 11), -rand(3, 6), 0, rand(3, 6), rand(8, 11), rand(13, 16)], q3 = m + s[6], q1 = m + s[2], iq = q3 - q1, to = pick([true, false]), max = to ? q3 + Math.ceil(1.5 * iq) + rand(4, 12) : m + rand(18, 22), a = s.map((v) => m + v).concat(max);
    return { de: `<p>Số đơn hàng trong 9 ngày: <b class="num">${shuffle(a).join(", ")}</b>. Xếp tăng dần rồi tính. Với 9 số đã xếp, Q1 là số thứ 3, trung vị là số thứ 5, Q3 là số thứ 7 (cách tính mặc định của numpy).</p>`,
      items: [["hs-q1", "Q1", q1], ["hs-q2", "Trung vị", m], ["hs-q3", "Q3", q3], ["hs-iqr", "IQR = Q3 − Q1", iq], ["hs-tren", "Ranh giới trên = Q3 + 1,5 × IQR", q3 + 1.5 * iq]].map(([id, n, v]) => ({ id, n, v })),
      why: `<p>Xếp tăng dần: ${a.join(", ")}. Giá trị lớn nhất ${max} ${to ? "vượt ranh giới nên vẽ thành một điểm ngoại lệ, râu trên dừng ở " + a[7] : "chưa vượt ranh giới nên râu trên kéo tới đúng " + max}.</p>` };
  });

  /* Trò chơi 4: đọc biểu đồ, số liệu sinh mới */
  part(function () {
    const near = (v, d, f) => { const s = new Set([v]); let n = 0; while (s.size < 4 && n++ < 90) { const x = v + pick([-3, -2, -1, 1, 2, 3]) * d; if (x > 0) s.add(x); } return [...s].map(f || String); };
    const names = (a, all) => [a, ...shuffle(all.filter((x) => x !== a)).slice(0, 3)];
    const uni = (n, a, b, st) => { const p = []; for (let v = a; v <= b; v += st) p.push(v); return shuffle(p).slice(0, n); };
    const D = {
      cot() { const c = CH.slice(0, 4), A = uni(4, 20, 90, 10), Bq = uni(4, 20, 90, 10), d = c.map((_, i) => Bq[i] - A[i]), mx = Math.max(...d); if (mx <= 0 || d.filter((x) => x === mx).length > 1) return D.cot(); const a = c[d.indexOf(mx)]; return { s: { type: "cot", cols: ["Cửa hàng", "Quý 1", "Quý 2"], rows: c.map((n, i) => [n, A[i], Bq[i]]), x: 0, ys: [1, 2], o: { yl: "Triệu đồng" } }, q: "Cửa hàng nào tăng nhiều nhất từ quý 1 sang quý 2?", o: names(a, c), why: `${a} tăng ${mx} triệu đồng.` }; },
      chong() { const c = CH.slice(0, 4), v = c.map(() => [rand(1, 5) * 10, rand(1, 5) * 10, rand(1, 4) * 10]), t = v.map((r) => r[0] + r[1] + r[2]), i = rand(0, 3); return { s: { type: "cot", cols: ["Cửa hàng", "Thực phẩm", "Thủ công", "Thời trang"], rows: c.map((n, k) => [n, ...v[k]]), x: 0, ys: [1, 2, 3], o: { mode: "chong", yl: "Triệu đồng", labels: true } }, q: `Tổng doanh thu của ${c[i]} là bao nhiêu triệu đồng?`, o: near(t[i], 10), why: `${v[i].join(" + ")} = ${t[i]}. Trên cột chồng, tổng là đỉnh của cả cột.` }; },
      tron() { const p = pick([[50, 25, 15, 10], [40, 30, 20, 10], [45, 25, 20, 10], [50, 30, 10, 10]]), n = shuffle(["Thực phẩm", "Thủ công", "Thời trang", "Khác"]), T = pick([200, 400, 600]), i = rand(0, 1); return { s: { type: "tron", cols: ["Nhóm", "Doanh thu"], rows: n.map((x, k) => [x, (p[k] * T) / 100]), x: 0, ys: [1], o: { labels: true, legend: "an" } }, q: `Tổng doanh thu là ${T} triệu đồng. Nhóm ${n[i]} đạt bao nhiêu triệu?`, o: near((p[i] * T) / 100, T / 20), why: `${p[i]}% của ${T} là ${(p[i] * T) / 100}.` }; },
      hop() { const L = ["Lớp A", "Lớp B", "Lớp C", "Lớp D"], md = uni(4, 5, 8, 0.8), sp = shuffle([0.4, 0.8, 1.2, 1.8]), hoi = pick([0, 1]), rows = L.flatMap((l, i) => [-1.6, -1, -0.7, -0.4, 0, 0.4, 0.7, 1, 1.6].map((z) => [l, Math.round(Math.max(0.5, Math.min(10, md[i] + z * sp[i] * 0.9)) * 10) / 10])), a = hoi ? L[sp.indexOf(1.8)] : L[md.indexOf(Math.max(...md))]; return { s: { type: "hop", cols: ["Lớp", "Điểm"], rows, x: 0, ys: [1], group: 0, o: { legend: "an" } }, q: hoi ? "Lớp nào có điểm phân tán nhất?" : "Lớp nào có điểm trung vị cao nhất?", o: names(a, L), why: hoi ? `Hộp của ${a} dài nhất, tức IQR lớn nhất.` : `Đường ngang trong hộp của ${a} nằm cao nhất.` }; },
      nhiet() { const G = ["8h", "11h", "14h", "17h", "20h"], N = ["T2", "T4", "T6", "T7", "CN"], z = N.map(() => G.map(() => rand(10, 60))), i = rand(0, 4), j = rand(0, 4); z[i][j] = 95; const a = `${N[i]}, ${G[j]}`, o = new Set([a]); while (o.size < 4) o.add(`${pick(N)}, ${pick(G)}`); return { s: { type: "nhiet", cols: ["Ngày", ...G], rows: N.map((n, k) => [n, ...z[k]]), x: 0, ys: [1, 2, 3, 4, 5] }, q: "Lúc nào đông khách nhất?", o: [...o], why: `Ô đậm nhất nằm ở hàng ${N[i]}, cột ${G[j]}.` }; },
      duong() { const n = 8, A = [30], Bq = [70]; const c = rand(3, 6); for (let i = 1; i < n; i++) { A.push(30 + (40 * i) / (c - 0.5) * 0.5 + rand(-1, 1)); Bq.push(70 - (40 * i) / (c - 0.5) * 0.5 + rand(-1, 1)); } const f = A.findIndex((v, i) => v > Bq[i]); if (f < 1 || f > 7) return D.duong(); return { s: { type: "duong", cols: ["Tháng", "Bán trực tuyến", "Bán tại quầy"], rows: A.map((v, i) => ["T" + (i + 1), Math.round(v), Math.round(Bq[i])]), x: 0, ys: [1, 2], o: { yl: "Triệu đồng" } }, q: "Tháng đầu tiên bán trực tuyến vượt bán tại quầy là tháng mấy?", o: names("T" + (f + 1), A.map((_, i) => "T" + (i + 1))), why: `Hai đường cắt nhau ngay trước T${f + 1}.`, chac: Math.round(A[f]) > Math.round(Bq[f]) && Math.round(A[f - 1]) < Math.round(Bq[f - 1]) }; },
      hist() { const d = [rand(2, 5), rand(8, 12), rand(16, 22), rand(9, 14), rand(3, 6)], m = ["0 đến 2", "2 đến 4", "4 đến 6", "6 đến 8", "8 đến 10"], v = d.flatMap((n, i) => Array.from({ length: n }, (_, k) => i * 2 + 0.3 + (1.4 * k) / n)); v[0] = 0; v[v.length - 1] = 10; const t = d[3] + d[4]; return { s: { type: "hist", cols: ["Điểm"], rows: v.map((x) => [x]), ys: [0], o: { bins: 5, labels: true, xl: "Điểm (mỗi khoảng rộng 2 điểm)" } }, q: "Có bao nhiêu sinh viên từ 6 điểm trở lên?", o: near(t, 2), why: `Cộng hai cột cuối: ${d[3]} + ${d[4]} = ${t}.` }; },
      bong() { const n = shuffle(["Bún bò", "Cơm hến", "Nem lụi", "Chè bưởi"]), k = shuffle([4, 9, 16, 30]), x = uni(4, 20, 60, 10), y = uni(4, 200, 900, 200), h = pick([0, 1]), a = h ? n[k.indexOf(30)] : n[x.indexOf(Math.max(...x))]; return { s: { type: "bong", cols: ["Món", "Giá (nghìn đồng)", "Lượng bán", "Lợi nhuận"], rows: n.map((m, i) => [m, x[i], y[i], k[i]]), x: 1, ys: [2], size: 3, group: 0, o: { op: 0.8 } }, q: h ? "Kích thước là lợi nhuận. Món nào lãi nhiều nhất?" : "Món nào có giá cao nhất?", o: names(a, n), why: h ? `Bong bóng ${a} to nhất.` : `Bong bóng ${a} nằm xa nhất về bên phải. Kích thước là lợi nhuận, không phải giá.` }; },
    };
    deck($("#g-doc"), "doc", "Mỗi lượt có 8 biểu đồ thuộc 8 loại, số liệu sinh mới từng lần.", () => shuffle(Object.keys(D)).map((k) => { let r; do r = D[k](); while (r.chac === false); return { id: "doc-" + k, q: r.q, o: r.o, a: r.o[0], why: r.why, s: r.s }; }), null, { show(it) { const h = $("#h-doc"); h.hidden = false; hinh(h, it.s, { fit: 0.56, live: false }); }, idle() { $("#h-doc").hidden = true; } });
  });

  /* Trò chơi 5: bấm vào thành phần */
  part(function () {
    const X = (i) => 90 + i * 62, Y = (v) => 270 - v * 2, d = [38, 52, 47, 66, 92, 74, 80], e = [30, 33, 41, 44, 52, 58, 61], P = (a) => a.map((v, i) => `${i ? "L" : "M"}${X(i)} ${Y(v)}`).join("");
    const svg = `<svg viewBox="0 0 560 345" class="tp-h" role="group" aria-label="Biểu đồ đường có đủ các thành phần">
      <g data-p="luoi">${[25, 50, 75, 100].map((v) => `<path d="M72 ${Y(v)}H480" stroke="#b9c5d8" stroke-width="1.2"/><path d="M72 ${Y(v)}H480" stroke="transparent" stroke-width="14"/>`).join("")}</g>
      <path d="M72 60V270H480" fill="none" stroke="#5f6f8f" stroke-width="1.6"/>
      <g data-p="vach">${d.map((_, i) => `<path d="M${X(i)} 270v9" stroke="#16233f" stroke-width="2.4"/><rect x="${X(i) - 9}" y="268" width="18" height="13" fill="transparent"/>`).join("")}</g>
      <g data-p="nhan">${d.map((_, i) => `<text x="${X(i)}" y="296" text-anchor="middle">T${i + 1}</text>`).join("")}${[0, 25, 50, 75, 100].map((v) => `<text x="64" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join("")}</g>
      <g data-p="duong"><path d="${P(d)}" fill="none" stroke="#0b6e75" stroke-width="3.4"/><path d="${P(e)}" fill="none" stroke="#d9701a" stroke-width="3.4"/><path d="${P(d)}${P(e)}" fill="none" stroke="transparent" stroke-width="13"/></g>
      <g data-p="dau">${d.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="7.5" fill="#0b6e75" stroke="#fff" stroke-width="2"/>`).join("")}${e.map((v, i) => `<rect x="${X(i) - 6.5}" y="${Y(v) - 6.5}" width="13" height="13" fill="#d9701a" stroke="#fff" stroke-width="2"/>`).join("")}</g>
      <g data-p="chuthich"><rect x="186" y="42" width="122" height="22" fill="transparent"/><text x="188" y="58">Festival Huế</text><path d="M276 62L326 82" stroke="#16233f" stroke-width="1.6"/><path d="M329 83l-10-1 4-7z" fill="#16233f"/></g>
      <g data-p="tieude"><rect x="70" y="4" width="330" height="28" fill="transparent"/><text x="72" y="25" font-weight="700" font-size="18">Khách tăng mạnh vào tháng 5</text></g>
      <g data-p="truc-x"><rect x="180" y="306" width="190" height="28" fill="transparent"/><text x="276" y="326" text-anchor="middle" font-weight="600">Tháng trong năm 2026</text></g>
      <g data-p="truc-y"><rect x="6" y="90" width="26" height="150" fill="transparent"/><text transform="translate(24 166) rotate(-90)" text-anchor="middle" font-weight="600">Nghìn lượt khách</text></g>
      <g data-p="chugiai"><rect x="486" y="60" width="72" height="62" fill="#fff" stroke="#b9c5d8"/><circle cx="498" cy="80" r="5" fill="#0b6e75"/><text x="508" y="85" font-size="12.5">Nội địa</text><rect x="493" y="98" width="10" height="10" fill="#d9701a"/><text x="508" y="108" font-size="12.5">Quốc tế</text></g></svg>`;
    vongs($("#g-thanhphan"), "thanhphan", "Có 8 câu. Đọc tên thành phần rồi bấm đúng vào nó trên hình.", 8, () => draw("thanhphan", B.tp, 8).map((c) => ({ ve(k, xong) {
      k.innerHTML = `<p class="card-q">Bấm vào: ${c.n}</p>${svg}`; const gs = $$("[data-p]", k); let het = false;
      gs.forEach((x) => { x.setAttribute("tabindex", 0); x.setAttribute("role", "button"); const f = () => { if (het) return; het = true; const ok = x.dataset.p === c.p; gs.find((y) => y.dataset.p === c.p).classList.add("dung"); if (!ok) x.classList.add("sai"); xong(ok ? 1 : 0, `${ok ? "Đúng." : `Chưa đúng. Bạn bấm vào ${B.tp.find((t) => t.p === x.dataset.p).n.toLowerCase()}, phần cần tìm đang được khoanh xanh.`} Lệnh trong matplotlib: <code>${c.l.replace(/"/g, "&quot;")}</code>.`, c.id); }; x.onclick = f; x.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }; });
    } })));
  });

  /* Trò chơi 6 */
  dung($("#g-dungmau"), "dungmau", () => {
    const same = (a, b) => a.length === b.length && a.every((v) => b.includes(v)), D = pick([
      { bo: "quy", s: { type: "cot", x: 0, ys: [1, 2, 3, 4], o: { mode: "chong", labels: true, title: "Doanh thu cả năm theo quý", yl: "Triệu đồng" } }, k: ["Các quý chồng lên nhau", (S) => S.o.mode === "chong"], c: ["Có ghi số lên hình", (S) => S.o.labels] },
      { bo: "quy", s: { type: "thanh", x: 0, ys: [3], o: { sort: "tang", hl: "Vỹ Dạ", title: "Doanh thu quý 3", xl: "Triệu đồng" } }, k: ["Xếp tăng dần", (S) => S.o.sort === "tang"], c: ["Chỉ nhấn Vỹ Dạ", (S) => S.o.hl === "Vỹ Dạ"] },
      { bo: "diem", s: { type: "diem", x: 0, ys: [1], group: 2, o: { trend: true, title: "Tự học nhiều, điểm có cao hơn?" } }, k: ["Tách màu theo lớp", (S) => S.group === 2], c: ["Có đường xu hướng", (S) => S.o.trend] },
      { bo: "sanpham", s: { type: "bong", x: 1, ys: [3], size: 2, o: { title: "Giá và lợi nhuận" } }, k: ["Kích thước là lượng bán", (S) => S.size === 2], c: ["Không tách màu theo nhóm", (S) => S.group == null] },
      { bo: "thang", s: { type: "vung", x: 0, ys: [1, 2], o: { legend: "phai", title: "Lượt khách hai năm đầu" } }, k: ["Không lấy năm 2026", (S) => !S.ys.includes(3)], c: ["Chú giải nằm bên phải", (S) => S.o.legend === "phai"] },
      { bo: "diem", s: { type: "hop", x: 2, ys: [1], group: 2, o: { title: "Điểm của ba lớp", grid: false } }, k: ["Mỗi lớp một hộp", (S) => S.group === 2], c: ["Tắt đường lưới", (S) => !S.o.grid], nox: 1 },
    ]), b = DuLieu.BO[D.bo], T = BieuDo.TYPES;
    return { id: "mau", bo: D.bo, de: "<p>Chỉnh biểu đồ bên dưới cho giống hình mẫu. Tiêu đề và tên trục không tính điểm. Mọi thứ cần thiết nằm trong các nhóm tùy chọn ở cạnh hình.</p>", mau: { ...D.s, cols: b.cols, rows: b.rows }, sua: (S) => { S.type = D.s.type === "cot" ? "duong" : "cot"; S.x = 0; S.ys = [b.cols.length > 3 ? 2 : 1]; S.group = null; S.size = null; Object.assign(S.o, { title: "", xl: "", yl: "" }); },
      muc: [[`Loại biểu đồ: ${T[D.s.type].n.toLowerCase()}`, (S) => S.type === D.s.type], D.nox ? ["Dùng đúng một biến số", (S) => S.type === "hop" && S.ys.length === 1] : [`Trục: cột "${b.cols[D.s.x]}"`, (S) => S.type === D.s.type && S.x === D.s.x], [`Số liệu: ${D.s.ys.map((y) => `"${b.cols[y]}"`).join(", ")}`, (S) => same(S.ys, D.s.ys)], [D.k[0], (S) => S.type === D.s.type && D.k[1](S)], [D.c[0], (S) => S.type === D.s.type && D.c[1](S)]] };
  });
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
