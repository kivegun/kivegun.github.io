(function () {
  "use strict";
  const { $, $$, vn, deck, chapter, draw, game, Score, shuffle, part } = UI, { rand, pick, say, vongs, ve } = Chung, B = window.KPDL[14], S = Dax.S, esc = BieuDo.esc;
  chapter(14);
  const M = {}, dat = (n, s) => (M[n] = Dax.doc(s));
  dat("Doanh thu", "SUM(BanHang[DoanhThu])"); dat("Lợi nhuận", "SUM(BanHang[DoanhThu]) - SUM(BanHang[ChiPhi])"); dat("Tỉ suất LN", "DIVIDE([Lợi nhuận], [Doanh thu])");
  const CODE = { "Doanh thu": "SUM(BanHang[DoanhThu])", "Lợi nhuận": "SUM(BanHang[DoanhThu]) - SUM(BanHang[ChiPhi])", "Tỉ suất LN": "DIVIDE([Lợi nhuận], [Doanh thu])" };
  const so = (v) => (v == null ? "(trống)" : typeof v !== "number" ? String(v) : Math.abs(v) < 10 && v % 1 ? vn(v, 3) : BieuDo.vn(Math.round(v * 10) / 10));
  let bi = null;

  /* Đầu trang: bấm vào nhóm hàng, đường doanh thu đổi theo */
  part(function () {
    const h = $("#hero"), N = ["Thực phẩm", "Thủ công", "Thời trang"]; let i = -1; h.innerHTML = '<div class="bi-loc"></div><div></div>';
    const go = () => { h.firstChild.innerHTML = ["Tất cả", ...N].map((n, k) => `<button type="button" aria-pressed="${k === i + 1}">${n}</button>`).join(""); $$("button", h).forEach((b, k) => (b.onclick = () => { i = k - 1; go(); })); const y = S.Lich.filter((l) => l.Nam === 2026).map((l) => Dax.tinh(M["Doanh thu"], Dax.cx({ "Lich[MaThang]": l.MaThang, ...(i >= 0 ? { "SanPham[NhomHang]": N[i] } : {}) }), M) / 1000); ve(h.lastChild, [{ type: "bar", x: y.map((_, k) => "T" + (k + 1)), y, marker: { color: i < 0 ? "#0b6e75" : ["#d9701a", "#6b5bd2", "#b3367f"][i] }, hovertemplate: "%{x}: %{y:.1f} triệu<extra></extra>" }], { yaxis: { range: [0, 15] }, margin: { l: 34, r: 6, t: 10, b: 28 } }, 0.5); };
    go();
  });

  deck($("#g-service"), "service", `Mỗi lượt có 8 việc cần làm, rút từ ${B.service.length}. Chọn nơi làm việc đó.`, () => draw("service", B.service, 8));
  deck($("#g-ketnoi"), "ketnoi", `Mỗi lượt có 8 câu, rút từ ${B.ketnoi.length}.`, () => draw("ketnoi", B.ketnoi, 8));

  /* ---- Power Query ---- */
  part(function () {
    const CH = ["Đông Ba", "Vỹ Dạ", "An Cựu"], ban = (t) => pick([t.toLowerCase(), t.toUpperCase(), t + " ", " " + t, t]);
    const TENB = { skip: "Bỏ 1 dòng đầu", head: "Dùng dòng đầu làm tiêu đề", blank: "Xóa dòng trống", trim: "Cắt khoảng trắng cột Cửa hàng", proper: "Viết hoa chữ đầu cột Cửa hàng", dup: "Xóa dòng trùng", total: "Bỏ dòng Tổng cộng", type: "Đổi kiểu dữ liệu", keep: "Giữ 5 dòng đầu", bocot: "Xóa cột Cửa hàng" };
    const MA = { skip: ["Removed Top Rows", (p) => `Table.Skip(${p}, 1)`], head: ["Promoted Headers", (p) => `Table.PromoteHeaders(${p}, [PromoteAllScalars = true])`], blank: ["Removed Blank Rows", (p) => `Table.SelectRows(${p}, each not List.IsEmpty(List.RemoveMatchingItems(Record.FieldValues(_), {"", null})))`], trim: ["Trimmed Text", (p) => `Table.TransformColumns(${p}, {{"Cửa hàng", Text.Trim, type text}})`], proper: ["Capitalized Each Word", (p) => `Table.TransformColumns(${p}, {{"Cửa hàng", Text.Proper, type text}})`], dup: ["Removed Duplicates", (p) => `Table.Distinct(${p})`], total: ["Filtered Rows", (p) => `Table.SelectRows(${p}, each [#"Số HĐ"] <> "Tổng cộng")`], type: ["Changed Type", (p) => `Table.TransformColumnTypes(${p}, {{"Ngày", type date}, {"Số lượng", Int64.Type}, {"Doanh thu", Int64.Type}}, "vi-VN")`], keep: ["Kept First Rows", (p) => `Table.FirstN(${p}, 5)`], bocot: ["Removed Columns", (p) => `Table.RemoveColumns(${p}, {"Cửa hàng"})`] };
    const K = ["Số HĐ", "Ngày", "Cửa hàng", "Số lượng", "Doanh thu"];
    const trong = (r) => r.every((x) => x == null || x === "");
    function ap(b, s) {
      const n = { c: s.c.map((x) => ({ ...x })), r: s.r.map((r) => [...r]) }, i = (t) => { const k = n.c.findIndex((c) => c.n === t); if (k < 0) throw new Error(`Bảng chưa có cột "${t}". Các cột đang là ${n.c.map((c) => c.n).join(", ")}.`); return k; };
      if (b === "skip") n.r.shift(); else if (b === "keep") n.r = n.r.slice(0, 5);
      else if (b === "head") { const h = n.r.shift(); n.c = n.c.map((c, k) => ({ n: h[k] || c.n, t: "chữ" })); }
      else if (b === "blank") n.r = n.r.filter((r) => !trong(r));
      else if (b === "trim") { const k = i("Cửa hàng"); n.r.forEach((r) => (r[k] = r[k] && r[k].trim())); }
      else if (b === "proper") { const k = i("Cửa hàng"); n.r.forEach((r) => (r[k] = r[k] && r[k].toLowerCase().replace(/(^|\s)(\S)/g, (m, a, c) => a + c.toUpperCase()))); }
      else if (b === "dup") { const h = new Set(); n.r = n.r.filter((r) => { const x = JSON.stringify(r); return h.has(x) ? false : h.add(x); }); }
      else if (b === "total") { const k = i("Số HĐ"); n.r = n.r.filter((r) => r[k] !== "Tổng cộng"); }
      else if (b === "bocot") { const k = i("Cửa hàng"); n.c.splice(k, 1); n.r.forEach((r) => r.splice(k, 1)); }
      else if (b === "type") { const q = i("Số lượng"), d = i("Doanh thu"), g = i("Ngày"); n.c[q].t = n.c[d].t = "số"; n.c[g].t = "ngày"; n.r.forEach((r) => [q, d].forEach((k) => { if (typeof r[k] === "string") r[k] = r[k] === "" ? null : +r[k].replace(/\./g, ""); })); }
      return n;
    }
    game("pq", function start() {
      const el = $("#g-pq"), n = 6, dl = Array.from({ length: n }, (_, k) => [`HD${201 + k}`, `${String(rand(1, 28)).padStart(2, "0")}/06/2026`, k < 3 ? CH[k] : pick(CH), String(rand(2, 9)), rand(4, 24) * 100]);
      const f = (r, t) => [r[0], r[1], t, r[3], BieuDo.vn(r[4])], bt = dl.map((r, k) => f(r, k === 0 ? "đông ba " : k === 1 ? "VỸ DẠ" : ban(r[2]))), t = rand(0, 1);
      bt.splice(t + 2, 0, f(dl[t], t ? "VỸ DẠ " : "đông ba")); bt.splice(rand(3, 5), 0, ["", "", "", "", ""]); bt.push(["Tổng cộng", "", "", "", BieuDo.vn(dl.reduce((a, r) => a + r[4], 0))]);
      const goc = { c: K.map((_, k) => ({ n: "Column" + (k + 1), t: "chữ" })), r: [["Báo cáo bán hàng tháng 6", "", "", "", ""], [...K], ...bt] }; let buoc = [], xong = false;
      const tinh = () => buoc.reduce((s, b) => ap(b, s), goc);
      el.innerHTML = `<div class="de"><p>Tệp Excel cửa hàng gửi về không dùng được ngay: có dòng tên báo cáo ở trên, dòng trống, dòng tổng cộng, tên cửa hàng viết lung tung và một hóa đơn nhập hai lần. Chọn các bước để có bảng sạch. Thứ tự bước ảnh hưởng tới kết quả, và có bước không nên dùng.</p></div><div class="dax-mau">${shuffle(Object.keys(TENB)).map((b) => `<button type="button" data-b="${b}">${TENB[b]}</button>`).join("")}</div><div class="two"><div class="scroll"><table class="pq-b"></table></div><div><h4>Applied Steps</h4><ul class="buocs"></ul><div class="row"><button class="btn" type="button" data-lui>Xóa bước cuối</button><button class="btn main" type="button" data-nop>Nộp bảng</button><button class="btn" type="button" data-moi>Đề khác</button></div></div></div><div class="say" aria-live="polite"><p>Bảng có ${goc.r.length} dòng. Hãy bắt đầu từ phần đầu bảng.</p></div>`;
      const sy = el.querySelector(".say");
      const go = () => { const s = tinh(); el.querySelector(".pq-b").innerHTML = `<tr>${s.c.map((c) => `<th>${esc(c.n)}<span class="kieu">${c.t}</span></th>`).join("")}</tr>${s.r.map((r) => `<tr>${r.map((x, k) => `<td class="${typeof x === "string" && x !== x.trim() ? "o" : ""}${typeof x === "number" ? " num" : ""}">${x == null || x === "" ? "" : esc(typeof x === "number" ? BieuDo.vn(x) : x.replace(/^ | $/g, "␣"))}</td>`).join("")}</tr>`).join("")}`; let p = "Source"; el.querySelector(".buocs").innerHTML = `<li>Source</li>${buoc.map((b) => { const h = `<li>${TENB[b]}<code>${esc(`#"${MA[b][0]}" = ${MA[b][1](p)}`)}</code></li>`; p = `#"${MA[b][0]}"`; return h; }).join("")}`; return s; };
      $$("[data-b]", el).forEach((b) => (b.onclick = () => { if (xong) return; const k = b.dataset.b; if (buoc.includes(k) && k !== "skip" && k !== "dup" && k !== "head") return say(sy, "Bước này đã có trong danh sách."); try { const tr = tinh(), s = ap(k, tr); buoc.push(k); go(); const x = tr.r.length - s.r.length; say(sy, `${TENB[k]}: ${x ? `bớt ${x} dòng, còn ${s.r.length}.` : k === "dup" ? "không có dòng nào giống hệt nhau. Để ý dấu ␣, đó là khoảng trắng thừa." : "xong."}`); } catch (e) { say(sy, esc(e.message), "no"); } }));
      el.querySelector("[data-lui]").onclick = () => { if (!xong) { buoc.pop(); go(); } }; el.querySelector("[data-moi]").onclick = start;
      el.querySelector("[data-nop]").onclick = (e) => {
        const s = tinh(), i = (t) => s.c.findIndex((c) => c.n === t), ch = i("Cửa hàng"), id = i("Số HĐ"), dt = i("Doanh thu"), dl0 = s.r.filter((r) => !trong(r) && r[0] !== "Tổng cộng" && /^HD/.test(r[0])), ma = dl0.map((r) => r[0]);
        const kq = [["Đúng tên cột, không còn dòng tên báo cáo", K.every((k) => i(k) >= 0 || (k === "Cửa hàng" && buoc.includes("bocot"))) && id >= 0], ["Không còn dòng trống", !s.r.some(trong)], ["Không còn dòng tổng cộng", !s.r.some((r) => r[0] === "Tổng cộng")], ["Tên cửa hàng thống nhất", ch >= 0 && dl0.length > 0 && dl0.every((r) => CH.includes(r[ch]))], ["Mỗi hóa đơn một dòng", new Set(ma).size === ma.length && ma.length > 0], ["Số lượng, doanh thu là số và ngày là kiểu ngày", dt >= 0 && s.c[dt].t === "số" && dl0.every((r) => typeof r[dt] === "number")], [`Còn đủ ${n} hóa đơn và 5 cột`, new Set(ma).size === n && s.c.length === 5]], ok = kq.filter((q) => q[1]).length, d = (ok / kq.length) * 10;
        xong = true; e.target.hidden = true; say(sy, `<p>Đạt ${ok}/${kq.length} yêu cầu, ${vn(d, 1)}/10 điểm.</p><ul>${kq.map(([t, b]) => `<li>${b ? "Đạt" : "Chưa đạt"}: ${t}</li>`).join("")}</ul>${ok < kq.length ? "<p>Một thứ tự chạy được: bỏ 1 dòng đầu, dùng dòng đầu làm tiêu đề, xóa dòng trống, bỏ dòng tổng cộng, cắt khoảng trắng, viết hoa chữ đầu, xóa dòng trùng, đổi kiểu. Phải cắt khoảng trắng trước khi xóa trùng, vì thừa một dấu cách là hai dòng đã khác nhau.</p>" : ""}`, ok === kq.length ? "ok" : "no");
        Score.done("pq", { score: d, ok, total: kq.length, miss: kq.flatMap((q, k) => (q[1] ? [] : ["pq-" + (k + 1)])) });
      };
      go();
    });
  });

  /* ---- Trang báo cáo ---- */
  part(function () {
    bi = Bi.mount($("#bi"), { measures: () => M });
    const dt = () => [{ f: "BanHang[DoanhThu]", a: "SUM" }];
    const mau = () => { bi.xoahet(); bi.them("the", { so: [{ m: "Doanh thu" }, { m: "Tỉ suất LN" }], ten: "Kết quả chung" }); bi.them("loc", { truc: "CuaHang[KhuVuc]" }); bi.them("thanh", { truc: "SanPham[TenSP]", so: dt(), sort: "giam" }); bi.them("duong", { truc: "Lich[Thang]", mau: "Lich[Nam]", so: dt() }); };
    mau(); $("#bi-mau").onclick = mau; $("#bi-trang").onclick = () => bi.xoahet();
  });
  game("baocao", function start() {
    const el = $("#g-baocao"), X = pick([["CuaHang[TenCH]", "cửa hàng"], ["SanPham[NhomHang]", "nhóm hàng"], ["SanPham[TenSP]", "sản phẩm"]]), K = pick([["CuaHang[KhuVuc]", "khu vực"], ["SanPham[NhomHang]", "nhóm hàng"]].filter((k) => k[0] !== X[0])), [t, c] = Dax.tach(K[0]), gt = pick([...new Set(S[t].map((r) => r[c]))]), q = pick(["Q1", "Q2", "Q3", "Q4"]), n = pick([2025, 2026]);
    const dap = Dax.tinh(M["Doanh thu"], Dax.cx({ [K[0]]: gt, "Lich[Quy]": q, "Lich[Nam]": n }), M);
    el.innerHTML = `<div class="de"><p>Trưởng phòng kinh doanh cần một trang báo cáo gồm:</p><ol><li>Một thẻ số hiện tổng doanh thu.</li><li>Biểu đồ cột hoặc thanh: doanh thu theo <b>${X[1]}</b>, xếp giảm dần.</li><li>Biểu đồ đường: doanh thu theo <b>tháng</b>, mỗi <b>năm</b> một đường.</li><li>Bộ lọc (slicer) theo <b>${K[1]}</b>.</li><li>Trả lời: doanh thu quý <b>${q}</b> năm <b>${n}</b> của ${K[1]} <b>${gt}</b> là bao nhiêu nghìn đồng? Thêm slicer Quý và Năm để đọc.</li></ol></div><div class="bi-game"></div><label class="f">Trả lời ý 5 (nghìn đồng)<br><input inputmode="decimal" data-tl></label><div class="row"><button class="btn main" type="button" data-nop>Nộp báo cáo</button><button class="btn" type="button" data-moi>Đề khác</button></div><div class="say" aria-live="polite"><p>Chọn hình trên trang trước, rồi bấm trường ở khung Dữ liệu.</p></div>`;
    const b = Bi.mount(el.querySelector(".bi-game"), { measures: () => M }), tong = Dax.tinh(M["Doanh thu"], Dax.cx(), M), laDT = (v) => v.so.some((g) => { try { return [{}, { "SanPham[NhomHang]": "Thủ công" }].every((x, i) => Math.abs(b.gia(g, Dax.cx(x)) - (i ? Dax.tinh(M["Doanh thu"], Dax.cx(x), M) : tong)) < 1e-6); } catch (e) { return false; } });
    el.querySelector("[data-moi]").onclick = start;
    el.querySelector("[data-nop]").onclick = (e) => {
      const H = b.hinh(), tl = parseFloat(el.querySelector("[data-tl]").value.replace(/[\s.]/g, "").replace(",", ".")), kq = [["Thẻ số hiện tổng doanh thu", H.some((v) => v.t === "the" && laDT(v))], [`Cột hoặc thanh: doanh thu theo ${X[1]}, giảm dần`, H.some((v) => (v.t === "cot" || v.t === "thanh") && v.truc === X[0] && laDT(v) && v.sort === "giam")], ["Đường: doanh thu theo tháng, mỗi năm một đường", H.some((v) => v.t === "duong" && v.truc === "Lich[Thang]" && v.mau === "Lich[Nam]" && laDT(v))], [`Có slicer ${K[1]}`, H.some((v) => v.t === "loc" && v.truc === K[0])], ["Đọc đúng doanh thu sau khi lọc", Math.abs(tl - dap) <= Math.max(1, dap * 0.005)]], ok = kq.filter((x) => x[1]).length, d = (ok / 5) * 10;
      e.target.hidden = true; say(el.querySelector(":scope > .say"), `<p>Đạt ${ok}/5 yêu cầu, ${vn(d, 1)}/10 điểm.</p><ul>${kq.map(([x, y]) => `<li>${y ? "Đạt" : "Chưa đạt"}: ${x}</li>`).join("")}</ul><p>Đáp số ý 5: ${BieuDo.vn(dap)} nghìn đồng.</p>`, ok === 5 ? "ok" : "no");
      Score.done("baocao", { score: d, ok, total: 5, miss: kq.flatMap((x, i) => (x[1] ? [] : ["bc-" + (i + 1)])) });
    };
  });

  /* ---- DAX ---- */
  const TRUC = [["SanPham[NhomHang]", "Nhóm hàng"], ["SanPham[TenSP]", "Sản phẩm"], ["CuaHang[TenCH]", "Cửa hàng"], ["CuaHang[KhuVuc]", "Khu vực"], ["Lich[Thang]", "Tháng"], ["Lich[Quy]", "Quý"]];
  const gtri = (k) => { const [t, c] = Dax.tach(k); return [...new Set(S[t].map((r) => r[c]))].sort((a, b) => (typeof a === "number" ? a - b : String(a).localeCompare(b, "vi"))); };
  part(function () {
    const el = $("#dax-lab"), MAU = [["Tổng", "Doanh thu = SUM(BanHang[DoanhThu])"], ["Tính trên từng dòng", "Theo giá niêm yết =\nSUMX(BanHang, BanHang[SoLuong] * RELATED(SanPham[DonGia]))"], ["Đổi bộ lọc", "Doanh thu Thực phẩm =\nCALCULATE([Doanh thu], SanPham[NhomHang] = \"Thực phẩm\")"], ["Tỉ trọng", "Tỉ trọng =\nDIVIDE([Doanh thu], CALCULATE([Doanh thu], ALL(SanPham)))"], ["Hóa đơn lớn", "Hóa đơn trên 500 =\nCOUNTROWS(FILTER(BanHang, BanHang[DoanhThu] > 500))"], ["Cộng dồn", "Cộng dồn từ đầu năm =\nTOTALYTD([Doanh thu], Lich[MaThang])"], ["So cùng kỳ", "Tăng so cùng kỳ =\nVAR truoc = CALCULATE([Doanh thu], SAMEPERIODLASTYEAR(Lich[MaThang]))\nRETURN DIVIDE([Doanh thu] - truoc, truoc)"], ["Xếp hạng", "Hạng =\nRANKX(ALL(SanPham[TenSP]), [Doanh thu])"]];
    el.innerHTML = `<div class="dax-mau">${MAU.map((m, i) => `<button type="button" data-m="${i}">${m[0]}</button>`).join("")}</div><textarea spellcheck="false" autocapitalize="off" aria-label="Công thức DAX"></textarea><div class="row"><button class="btn main" type="button" data-tinh>Tính</button><button class="btn" type="button" data-luu>Đưa vào trang báo cáo</button><label class="x-chon">Hàng <select data-h>${TRUC.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></label><label class="ck"><input type="checkbox" data-n checked> Tách cột theo năm</label></div><div class="two"><div class="scroll" data-b></div><div class="say" aria-live="polite"></div></div>`;
    const ta = el.querySelector("textarea"), sy = el.querySelector(".say"), h = el.querySelector("[data-h]"), cn = el.querySelector("[data-n]"); let o = null;
    const go = () => {
      let n, f, e; try { [n, f] = Dax.ten(ta.value); e = Dax.doc(f); } catch (x) { return say(sy, esc(x.message), "no"); }
      const R = [...gtri(h.value), null], C = cn.checked ? [2025, 2026, null] : [null], ctx = (r, c) => Dax.cx({ ...(r != null ? { [h.value]: r } : {}), ...(c != null ? { "Lich[Nam]": c } : {}) });
      try {
        const v = R.map((r) => C.map((c) => Dax.tinh(e, ctx(r, c), M)));
        el.querySelector("[data-b]").innerHTML = `<table><tr><th>${TRUC.find((t) => t[0] === h.value)[1]}</th>${C.map((c) => `<th>${c == null ? (cn.checked ? "Cả hai năm" : esc(n)) : c}</th>`).join("")}</tr>${R.map((r, i) => `<tr><td>${r == null ? "Tổng" : esc(r)}</td>${v[i].map((x, j) => `<td class="num"><button type="button" data-i="${i}" data-j="${j}">${esc(so(x))}</button></td>`).join("")}</tr>`).join("")}</table>`;
        const gt = (i, j) => { const r = R[i], c = C[j], k = ctx(r, c), nd = Dax.dong("BanHang", k).length, L = [r != null ? `${h.value} = ${esc(r)}` : "", c != null ? `Lich[Nam] = ${c}` : ""].filter(Boolean); $$("td", el).forEach((d) => d.classList.remove("on")); el.querySelector(`[data-i="${i}"][data-j="${j}"]`).parentNode.classList.add("on"); say(sy, `<p>Ô này ra <b>${esc(so(v[i][j]))}</b>. Ngữ cảnh lọc: ${L.length ? L.map((x) => `<code>${x}</code>`).join(" và ") : "không có bộ lọc nào"}.</p><p>Bộ lọc đó để lại ${nd}/${S.BanHang.length} dòng của BanHang.${/CALCULATE|TOTALYTD/i.test(f) ? " CALCULATE và các hàm thời gian thay đổi bộ lọc này trước khi tính, nên số dòng thật sự dùng có thể khác." : ""}</p>`); };
        $$("[data-i]", el).forEach((b) => (b.onclick = () => gt(+b.dataset.i, +b.dataset.j))); gt(0, 0); o = [n, f];
        
      } catch (x) { el.querySelector("[data-b]").innerHTML = ""; o = null; say(sy, esc(x.message), "no"); }
    };
    $$("[data-m]", el).forEach((b) => (b.onclick = () => { const i = +b.dataset.m; ta.value = MAU[i][1]; h.value = i === 5 || i === 6 ? "Lich[Thang]" : i === 7 ? "SanPham[TenSP]" : "SanPham[NhomHang]"; go(); }));
    el.querySelector("[data-tinh]").onclick = go; h.onchange = cn.onchange = go; ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } };
    el.querySelector("[data-luu]").onclick = () => { go(); if (!o) return; const [n, f] = o; if (new RegExp("\\[\\s*" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\]", "i").test(f)) return say(sy, "Measure không được gọi lại chính nó. Hãy đặt tên khác.", "no"); dat(n, f); CODE[n] = f; bi && bi.moi(); say(sy, `Đã thêm measure <b>${esc(n)}</b>. Mở khung Dữ liệu của <a href="#ve">trang báo cáo ở mục 4.6</a> để dùng.`, "ok"); };
    ta.value = MAU[0][1]; go();
  });
  const ngucanh = (it) => { const L = [{}]; it.xem.forEach((x) => { if (x[0] === "!") { L.length = 0; x = x.slice(1); } const [a, b] = x.split("×"); gtri(a).forEach((p) => (b ? gtri(b).forEach((q) => L.push({ [a]: p, [b]: q })) : L.push({ [a]: p }))); }); return it.xem[0].includes("×") ? L.slice(1) : L; };
  vongs($("#g-dax"), "dax", "Có 5 câu, dễ trước khó sau. Viết công thức, bấm Thử để xem kết quả, rồi nộp. Nộp đúng lần đầu được trọn điểm, lần hai được 0,7, lần ba được 0,4. Trang chấm bằng kết quả tính ra nên viết cách nào cũng được.", 5, () => draw("dax", B.dax.filter((d) => d.muc === 1), 1).concat(draw("dax", B.dax.filter((d) => d.muc === 2), 2), draw("dax", B.dax.filter((d) => d.muc === 3), 2)).map((it) => ({
    ve(k, xong) {
      let lan = 0; const chuan = Dax.doc(it.ref), L = ngucanh(it), [ha, hb] = it.xem[0].replace("!", "").split("×");
      k.innerHTML = `<p class="card-q">${it.de}</p><p class="note">Bảng: BanHang (SoHD, MaKH, SoLuong, DoanhThu, ChiPhi), SanPham (TenSP, NhomHang, DonGia), CuaHang (TenCH, KhuVuc), Lich (MaThang, Nam, Quy, Thang). Gọi được [Doanh thu] và [Lợi nhuận].</p><div class="dax"><textarea spellcheck="false" autocapitalize="off" aria-label="Công thức DAX">Kết quả = </textarea></div><div class="row"><button class="btn" type="button">Thử</button><button class="btn main" type="button">Nộp</button></div><div class="kq" aria-live="polite"></div>`;
      const ta = k.querySelector("textarea"), [thu, nop] = k.querySelectorAll(".btn"), kq = k.querySelector(".kq"), G = { "Doanh thu": Dax.doc("SUM(BanHang[DoanhThu])"), "Lợi nhuận": Dax.doc(CODE["Lợi nhuận"]) };
      const doc = () => { const [, f] = Dax.ten(ta.value); return Dax.doc(f); };
      const bang = (e) => { const H = hb ? gtri(hb) : gtri(ha); return `<div class="scroll"><table><tr><th>${hb ? "Tháng, năm 2026" : Bi.TEN[Dax.tach(ha)[1]]}</th><th>Kết quả</th></tr>${H.map((x) => `<tr><td>${esc(x)}</td><td class="num">${esc(so(Dax.tinh(e, Dax.cx(hb ? { [ha]: 2026, [hb]: x } : { [ha]: x }), G)))}</td></tr>`).join("")}</table></div>`; };
      thu.onclick = () => { try { kq.innerHTML = bang(doc()); } catch (e) { kq.innerHTML = `<div class="say no"><p>${esc(e.message)}</p></div>`; } };
      nop.onclick = () => {
        let e, dung = false, t; try { e = doc(); dung = L.every((c) => { const a = Dax.tinh(e, Dax.cx(c), G), b = Dax.tinh(chuan, Dax.cx(c), G); return typeof (a ?? 0) === "number" && Math.abs((a ?? 0) - (b ?? 0)) <= 1e-6 * Math.max(1, Math.abs(b ?? 0)); }); t = "Công thức chạy được nhưng ra số khác với yêu cầu."; } catch (x) { kq.innerHTML = `<div class="say no"><p>${esc(x.message)}</p><p>Lỗi cú pháp không tính là một lần nộp.</p></div>`; return; }
        lan++; if (!dung && lan < 3) { kq.innerHTML = `<div class="say no"><p>${t} Còn ${3 - lan} lần nộp. Gợi ý: ${esc(it.goi)}</p></div>${bang(e)}`; return; }
        thu.disabled = nop.disabled = true; kq.innerHTML = bang(chuan); xong(dung ? [1, 0.7, 0.4][lan - 1] : 0, `<p>${dung ? "Đúng." : "Chưa đúng."} Một cách viết:</p><p><code>${esc(it.ref)}</code></p>`, it.id);
      };
    },
  })));

  /* ---- Nhúng báo cáo thật ---- */
  part(function () {
    const i = $("#nh-l"), k = $("#nh-k"), s = $("#nh-s"), KEY = "tqh-nhung";
    const doi = (t) => { const m = t.match(/src\s*=\s*["']([^"']+)["']/i); let u; try { u = new URL((m ? m[1] : t).trim().replace(/&amp;/g, "&")); } catch (e) { return { e: "Đây chưa phải một liên kết. Dán cả địa chỉ bắt đầu bằng https://." }; } if (u.protocol !== "https:") return { e: "Liên kết phải bắt đầu bằng https://." }; if (u.hostname === "app.powerbi.com") return /^\/(view|reportEmbed)$/.test(u.pathname) ? { u: u.href, t: "Power BI" } : { e: "Đây là liên kết xem trong tài khoản, không nhúng được. Cần liên kết dạng app.powerbi.com/view?r=... lấy từ File, Embed report, Publish to web." }; if (u.hostname === "lookerstudio.google.com" || u.hostname === "datastudio.google.com") { if (!/\/reporting\//.test(u.pathname)) return { e: "Cần liên kết của một báo cáo, trong địa chỉ có chữ /reporting/." }; u.pathname = u.pathname.replace(/^\/(u\/\d+\/)?(embed\/)?(u\/\d+\/)?reporting\//, "/embed/reporting/").replace(/\/edit$/, ""); return { u: u.href, t: "Data Studio" }; } return { e: "Trang chỉ nhận liên kết Power BI (app.powerbi.com) và Data Studio (lookerstudio.google.com, datastudio.google.com)." }; };
    const go = () => { const r = doi(i.value); if (r.e) { k.hidden = true; return say(s, r.e, "no"); } k.hidden = false; k.innerHTML = ""; const f = document.createElement("iframe"); f.src = r.u; f.title = "Báo cáo " + r.t; f.allowFullscreen = true; f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-storage-access-by-user-activation allow-forms"); k.append(f); try { localStorage.setItem(KEY, i.value); } catch (e) {} say(s, `Đang mở báo cáo ${r.t}. Nếu khung báo không có quyền, báo cáo chưa được bật nhúng hoặc chưa công khai.`); };
    $("#nh-m").onclick = go; i.onkeydown = (e) => { if (e.key === "Enter") go(); }; try { i.value = localStorage.getItem(KEY) || ""; } catch (e) {}
    window._doiLienKet = doi;
  });
  $("#tai-bang").onclick = () => Object.entries(S).forEach(([t, r], k) => setTimeout(() => { const c = Object.keys(r[0]), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + [c.join(","), ...r.map((x) => c.map((y) => x[y]).join(","))].join("\n")], { type: "text/csv" })); a.download = t + ".csv"; a.click(); }, k * 400));

  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
