/* Trang báo cáo mô phỏng Power BI: kéo trường vào ô, lọc chéo giữa các hình, dùng lại measure đã viết.
   Bi.mount(el, {measures, onChange}) trả về {hinh(), chon, them, xoahet, gia(f, cx)} */
(function () {
  "use strict";
  const B = BieuDo, S = Dax.S, esc = B.esc;
  const TRUONG = { BanHang: ["SoLuong", "DoanhThu", "ChiPhi", "SoHD", "MaKH"], SanPham: ["TenSP", "NhomHang", "DonGia"], CuaHang: ["TenCH", "KhuVuc"], Lich: ["Nam", "Quy", "Thang"] };
  const SO = new Set(["BanHang[SoLuong]", "BanHang[DoanhThu]", "BanHang[ChiPhi]", "SanPham[DonGia]"]);
  const GOP = { SUM: "Tổng", AVERAGE: "Trung bình", MIN: "Nhỏ nhất", MAX: "Lớn nhất", COUNTA: "Đếm", DISTINCTCOUNT: "Đếm giá trị khác nhau" };
  const LOAI = { cot: "Cột", thanh: "Thanh ngang", duong: "Đường", tron: "Tròn", the: "Thẻ số", bang: "Bảng", loc: "Bộ lọc (slicer)" };
  const TEN = { SoLuong: "Số lượng", DoanhThu: "Doanh thu", ChiPhi: "Chi phí", SoHD: "Số hóa đơn", MaKH: "Mã khách", TenSP: "Sản phẩm", NhomHang: "Nhóm hàng", DonGia: "Đơn giá", TenCH: "Cửa hàng", KhuVuc: "Khu vực", Nam: "Năm", Quy: "Quý", Thang: "Tháng" };
  const MAU = ["#0b6e75", "#d9701a", "#6b5bd2", "#b3367f", "#7d8a16", "#2563c9", "#a63d2f", "#4c5a73"];
  const cot = (f) => Dax.tach(f)[1], ten = (f) => TEN[cot(f)] || f;
  const icon = { cot: "M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z", thanh: "M3 4h10v4H3zM3 10h17v4H3zM3 16h7v4H3z", duong: "M3 17l5-6 4 3 8-9 1.4 1.3L12.300 17 8 13.800 4.400 18z", tron: "M12 3a9 9 0 109 9h-9zM14 2v8h8a8 8 0 00-8-8z", the: "M3 6h18v12H3zM5 8v8h14V8zM8 10h8v4H8z", bang: "M3 4h18v16H3zM5 9v3h6V9zM13 9v3h6V9zM5 14v4h6v-4zM13 14v4h6v-4z", loc: "M3 5h18l-7 8v6l-4 2v-8z" };

  function mount(el, o) {
    o = o || {}; let V = [], chon = null, n = 0, cheo = null, luc = 0; const measures = () => (o.measures ? o.measures() : {});
    el.classList.add("bi");
    el.innerHTML = `<div class="bi-mo"><div class="bi-them" role="group" aria-label="Thêm hình">${Object.entries(LOAI).map(([k, t]) => `<button type="button" data-them="${k}" title="Thêm ${t.toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${icon[k]}"/></svg><span>${t}</span></button>`).join("")}</div>
      <div class="bi-chinh"><div class="bi-trang" aria-label="Trang báo cáo"></div><div class="bi-ben"><section class="bi-o" aria-label="Ô của hình đang chọn"></section><section class="bi-truong"><h4>Dữ liệu</h4><p class="note">Bấm vào trường để thả vào ô hợp lý, hoặc kéo vào đúng ô.</p><div></div></section></div></div></div>`;
    const $ = (s) => el.querySelector(s), trang = $(".bi-trang"), ben = $(".bi-o"), ds = $(".bi-truong div");
    const cur = () => V.find((v) => v.id === chon);

    /* ngữ cảnh lọc của một hình: mọi slicer khác và phần đang bấm ở hình khác */
    const cxCua = (v) => { const f = {}; const g = (k, s) => (f[k] = f[k] ? new Set([...s].filter((x) => f[k].has(x))) : new Set(s)); V.forEach((w) => { if (w.t === "loc" && w.truc && w.id !== v.id && w.sel.size) g(w.truc, w.sel); }); if (cheo && cheo.id !== v.id) Object.entries(cheo.f).forEach(([k, x]) => g(k, [x])); return { f, r: null }; };
    const them1 = (cx, k, x) => ({ ...cx, f: { ...cx.f, [k]: cx.f[k] && !cx.f[k].has(x) ? new Set() : new Set([x]) } });
    const gia = (g, cx) => { const M = measures(); if (g.m) { if (!M[g.m]) return null; const v = Dax.tinh(M[g.m], cx, M); return typeof v === "boolean" ? String(v) : v; } return Dax.tinh({ k: "ham", n: g.a, a: [{ k: "cot", c: g.f }] }, cx, M); };
    const tenG = (g) => (g.m ? g.m : `${GOP[g.a]} ${ten(g.f).toLowerCase()}`);
    const muc = (f) => { const [t, c] = Dax.tach(f); return [...new Set(S[t].map((r) => r[c]))].sort((a, b) => (typeof a === "number" ? a - b : String(a).localeCompare(b, "vi", { numeric: true }))); };
    const fmt = (v) => (v == null ? "" : typeof v === "string" ? v : Math.abs(v) < 10 && v % 1 ? B.vn(Math.round(v * 1000) / 1000) : B.vn(Math.round(v * 10) / 10));

    function tinhBang(v) {
      const cx = cxCua(v), hang = v.truc ? muc(v.truc) : [null], ld = v.mau && v.t !== "the" && v.t !== "bang" && v.t !== "tron" ? muc(v.mau) : null;
      let r = hang.map((h) => { const c = h == null ? cx : them1(cx, v.truc, h); return { h, v: ld ? ld.map((l) => gia(v.so[0], them1(c, v.mau, l))) : v.so.map((g) => gia(g, c)) }; }).filter((x) => x.h == null || x.v.some((y) => y != null));
      if (v.sort !== "ten" && v.truc) { const s = (x) => x.v.reduce((a, b) => a + (+b || 0), 0); r = [...r].sort((a, b) => (v.sort === "tang" ? s(a) - s(b) : s(b) - s(a))); }
      return { cx, r, ld };
    }
    const tieude = (v) => v.ten || (v.t === "loc" ? (v.truc ? ten(v.truc) : "Bộ lọc") : v.so.length ? v.so.map(tenG).join(", ") + (v.truc && v.t !== "the" ? " theo " + ten(v.truc).toLowerCase() : "") + (v.mau && v.t !== "the" && v.t !== "bang" && v.t !== "tron" ? " và " + ten(v.mau).toLowerCase() : "") : LOAI[v.t]);
    function veHinh(v, k) {
      const can = v.t === "loc" ? !v.truc : !v.so.length || (["cot", "thanh", "duong", "tron"].includes(v.t) && !v.truc);
      if (can) { k.innerHTML = `<p class="note">${v.t === "loc" ? "Chọn một trường chữ, ví dụ Khu vực." : v.t === "the" ? "Chọn một trường số, ví dụ Doanh thu." : v.so.length ? "Còn thiếu trường cho trục." : v.truc ? "Còn thiếu trường số cho phần giá trị." : "Chọn một trường chữ và một trường số."}</p>`; return; }
      try {
        if (v.t === "loc") { k.innerHTML = `<div class="bi-loc">${muc(v.truc).map((x, i) => `<button type="button" aria-pressed="${v.sel.has(x)}" data-i="${i}">${esc(x)}</button>`).join("")}</div>`; const m = muc(v.truc); k.querySelectorAll("button").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const x = m[b.dataset.i]; v.sel.has(x) ? v.sel.delete(x) : v.sel.add(x); chon = v.id; ve(); })); return; }
        const { cx, r, ld } = tinhBang(v);
        if (v.t === "the") { k.innerHTML = `<div class="bi-the">${v.so.map((g) => `<div><b>${fmt(gia(g, cx)) || "(Trống)"}</b><span>${esc(tenG(g))}</span></div>`).join("")}</div>`; return; }
        if (v.t === "bang") { k.innerHTML = `<div class="scroll"><table><tr>${v.truc ? `<th>${ten(v.truc)}</th>` : ""}${v.so.map((g) => `<th>${esc(tenG(g))}</th>`).join("")}</tr>${v.truc ? r.map((x) => `<tr><td>${esc(x.h)}</td>${x.v.map((y) => `<td class="num">${fmt(y)}</td>`).join("")}</tr>`).join("") : ""}<tr>${v.truc ? "<th>Tổng</th>" : ""}${v.so.map((g) => `<th class="num">${fmt(gia(g, cx))}</th>`).join("")}</tr></table></div>`; return; }
        if (!r.length) { k.innerHTML = '<p class="note">Không có dòng nào đi qua các bộ lọc.</p>'; return; }
        const X = r.map((x) => String(x.h)), ch = ld ? ld.map(String) : v.so.map(tenG), ngang = v.t === "thanh", mo = (i, j) => (cheo && cheo.id === v.id ? (cheo.f[v.truc] === r[i].h && (!ld || cheo.f[v.mau] === ld[j]) ? 1 : 0.35) : 1);
        const data = v.t === "tron" ? [{ type: "pie", labels: X, values: r.map((x) => x.v[0]), sort: false, direction: "clockwise", marker: { colors: X.map((_, i) => MAU[i % 8]), line: { color: "#fff", width: 1.5 } }, textinfo: "percent", hovertemplate: "%{label}: %{value:,.0f}<extra></extra>" }]
          : ch.map((c, j) => { const y = r.map((x) => x.v[j]); return v.t === "duong" ? { type: "scatter", mode: "lines+markers", name: c, x: X, y, line: { color: MAU[j % 8], width: 2.5 }, marker: { size: 8, opacity: r.map((_, i) => mo(i, j)) } } : { type: "bar", name: c, orientation: ngang ? "h" : "v", x: ngang ? y : X, y: ngang ? X : y, marker: { color: MAU[j % 8], opacity: r.map((_, i) => mo(i, j)) } }; });
        k.innerHTML = '<div class="bi-ve"></div>'; const d = k.firstChild, w = d.clientWidth || 300, cat = { type: "category", tickfont: { size: 11 } }, val = { separatethousands: true, rangemode: "tozero", nticks: 5, tickfont: { size: 11 } };
        const nhieu = ch.length > 1 || v.t === "tron";
        Plotly.newPlot(d, data, { width: w, height: 236, margin: { l: 8, r: 8, t: nhieu ? 26 : 8, b: 8 }, separators: ",.", font: { family: '"Be Vietnam Pro",sans-serif', size: 11, color: "#16233f" }, dragmode: false, showlegend: nhieu, legend: { orientation: "h", x: 0, y: 1.02, yanchor: "bottom", font: { size: 11 } }, paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", barmode: ld && v.chong ? "stack" : "group", xaxis: { automargin: true, gridcolor: "#e4e9f2", ...(ngang ? val : cat) }, yaxis: { automargin: true, gridcolor: "#e4e9f2", ...(ngang ? { ...cat, autorange: "reversed" } : val) } }, { displayModeBar: false, responsive: false });
        d.on("plotly_click", (e) => { if (Date.now() - luc < 600) return; luc = Date.now(); /* chạm một lần, Plotly báo hai lần */ const p = e.points[0], i = p.pointNumber ?? p.i, j = p.curveNumber || 0, f = { [v.truc]: r[i].h }; if (ld) f[v.mau] = ld[j]; cheo = cheo && cheo.id === v.id && JSON.stringify(cheo.f) === JSON.stringify(f) ? null : { id: v.id, f }; chon = v.id; setTimeout(ve); });
      } catch (e) { k.innerHTML = `<p class="say no">${esc(e.message)}</p>`; }
    }
    function veTrang() {
      const cu = scrollY; trang.innerHTML = ""; if (!V.length) trang.innerHTML = '<p class="trong">Trang báo cáo đang trống. Bấm một loại hình ở hàng trên để thêm.</p>';
      V.forEach((v) => { const d = document.createElement("div"); d.className = `bi-h ${v.t}${v.id === chon ? " on" : ""}`; d.innerHTML = `<header><button type="button" class="bi-ten">${esc(tieude(v))}</button><button type="button" class="bi-xoa" aria-label="Xóa hình">Xóa</button></header><div class="bi-k"></div>`; trang.append(d); d.onclick = () => { if (chon !== v.id) { chon = v.id; trang.querySelectorAll(".bi-h").forEach((x) => x.classList.toggle("on", x === d)); veBen(); } }; d.querySelector(".bi-xoa").onclick = (e) => { e.stopPropagation(); V = V.filter((x) => x !== v); if (cheo && cheo.id === v.id) cheo = null; if (chon === v.id) chon = V.length ? V[V.length - 1].id : null; ve(); }; veHinh(v, d.querySelector(".bi-k")); });
      if (cheo) { const p = document.createElement("p"); p.className = "bi-cheo"; p.innerHTML = `Đang lọc chéo: ${Object.entries(cheo.f).map(([k, x]) => `${ten(k)} = ${esc(x)}`).join(", ")}. <button class="btn" type="button">Bỏ lọc</button>`; p.querySelector("button").onclick = () => { cheo = null; ve(); }; trang.prepend(p); }
      scrollTo(scrollX, cu);
    }
    const O = { truc: { cot: "Trục X", thanh: "Trục Y", duong: "Trục X", tron: "Chú giải", bang: "Hàng", loc: "Trường" }, so: { cot: "Trục Y (giá trị)", thanh: "Trục X (giá trị)", duong: "Trục Y (giá trị)", tron: "Giá trị", the: "Giá trị", bang: "Cột giá trị" }, mau: { cot: "Chú giải", thanh: "Chú giải", duong: "Chú giải" } };
    const chip = (v, w, t, i) => `<span class="bi-chip">${t}<button type="button" data-bo="${w}" data-i="${i}" aria-label="Bỏ trường">×</button></span>`;
    function veBen() {
      const v = cur(); if (!v) { ben.innerHTML = "<h4>Hình</h4><p class='note'>Chưa chọn hình nào.</p>"; return; }
      const o1 = (w) => (O[w][v.t] ? `<div class="bi-w" data-w="${w}"><span>${O[w][v.t]}</span><div>${w === "so" ? v.so.map((g, i) => chip(v, w, g.m ? esc(g.m) : `<select data-gop="${i}" aria-label="Cách gộp ${ten(g.f)}">${Object.entries(GOP).filter(([k]) => SO.has(g.f) || k === "COUNTA" || k === "DISTINCTCOUNT").map(([k, t]) => `<option value="${k}" ${k === g.a ? "selected" : ""}>${t}</option>`).join("")}</select> ${ten(g.f)}`, i)).join("") : v[w] ? chip(v, w, ten(v[w]), 0) : ""}${(w === "so" ? !v.so.length : !v[w]) ? "<i>Thả trường vào đây</i>" : ""}</div></div>` : "");
      ben.innerHTML = `<h4>${LOAI[v.t]}</h4>${o1("truc")}${o1("so")}${o1("mau")}${v.t !== "loc" ? `<label class="f">Tiêu đề<input data-ten value="${esc(v.ten || "")}" placeholder="${esc(tieude({ ...v, ten: "" }))}"></label>` : ""}${O.truc[v.t] && v.t !== "loc" ? `<label class="f">Sắp xếp<select data-sort>${[["ten", "Theo tên"], ["giam", "Giá trị giảm dần"], ["tang", "Giá trị tăng dần"]].map(([k, t]) => `<option value="${k}" ${v.sort === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}${v.mau && (v.t === "cot" || v.t === "thanh") ? `<label class="ck"><input type="checkbox" data-chong ${v.chong ? "checked" : ""}> Xếp chồng</label>` : ""}`;
      ben.querySelectorAll("[data-bo]").forEach((b) => (b.onclick = () => { if (b.dataset.bo === "so") v.so.splice(+b.dataset.i, 1); else { v[b.dataset.bo] = null; v.sel.clear(); } if (cheo && cheo.id === v.id) cheo = null; ve(); }));
      ben.querySelectorAll("[data-gop]").forEach((s) => (s.onchange = () => { v.so[s.dataset.gop].a = s.value; ve(); }));
      const t = ben.querySelector("[data-ten]"); if (t) t.onchange = () => { v.ten = t.value.trim(); veTrang(); };
      const s = ben.querySelector("[data-sort]"); if (s) s.onchange = () => { v.sort = s.value; veTrang(); bao(); };
      const c = ben.querySelector("[data-chong]"); if (c) c.onchange = () => { v.chong = c.checked; veTrang(); };
      ben.querySelectorAll(".bi-w").forEach((w) => { w.ondragover = (e) => { e.preventDefault(); w.classList.add("vao"); }; w.ondragleave = () => w.classList.remove("vao"); w.ondrop = (e) => { e.preventDefault(); w.classList.remove("vao"); const f = e.dataTransfer.getData("text/plain"); if (f) tha(v, w.dataset.w, f); }; });
    }
    function tha(v, w, f) {
      const m = f.startsWith("m:"), so = m || SO.has(f);
      if (w === "so") { const g = m ? { m: f.slice(2) } : { f, a: SO.has(f) ? "SUM" : "DISTINCTCOUNT" }; if (v.t === "tron" || v.mau) v.so = [g]; else if (!v.so.some((x) => tenG(x) === tenG(g))) v.so.push(g); }
      else if (so) { say(m ? "Measure là kết quả tính, chỉ đặt vào ô giá trị." : `${ten(f)} là số cần cộng, nên đặt vào ô giá trị.`); return; }
      else if (Dax.tach(f)[0] === "BanHang") { say(`${ten(f)} có quá nhiều giá trị khác nhau để làm trục. Đặt vào ô giá trị để đếm.`); return; }
      else { v[w] = f; v.sel.clear(); if (w === "truc" && v.mau === f) v.mau = null; if (w === "mau") { if (v.truc === f) v.truc = null; v.so = v.so.slice(0, 1); } }
      if (cheo && cheo.id === v.id) cheo = null; ve();
    }
    const say = (t) => { const p = $(".bi-truong .note"); p.textContent = t; };
    function tuDong(f) {
      let v = cur(); const m = f.startsWith("m:"), so = m || SO.has(f) || Dax.tach(f)[0] === "BanHang"; say("Bấm vào trường để thả vào ô hợp lý, hoặc kéo vào đúng ô.");
      if (!v) { v = them(so ? "the" : "bang"); }
      if (v.t === "loc") return so ? say("Slicer cần trường chữ hoặc thời gian, ví dụ Khu vực.") : tha(v, "truc", f);
      if (so) return tha(v, "so", f); if (v.t === "the") return say("Thẻ số chỉ nhận trường số.");
      tha(v, !v.truc || !O.mau[v.t] ? "truc" : "mau", f);
    }
    function veTruong() {
      const M = Object.keys(measures()); ds.innerHTML = (M.length ? `<details open><summary>Measure</summary>${M.map((m) => `<button type="button" draggable="true" data-f="m:${esc(m)}">${esc(m)}<small>fx</small></button>`).join("")}</details>` : "") + Object.entries(TRUONG).map(([t, c]) => `<details open><summary>${t}</summary>${c.map((x) => `<button type="button" draggable="true" data-f="${t}[${x}]">${TEN[x]}${SO.has(`${t}[${x}]`) ? "<small>Σ</small>" : ""}</button>`).join("")}</details>`).join("");
      ds.querySelectorAll("[data-f]").forEach((b) => { b.onclick = () => tuDong(b.dataset.f); b.ondragstart = (e) => e.dataTransfer.setData("text/plain", b.dataset.f); });
    }
    const bao = () => o.onChange && o.onChange();
    const ve = () => { veTrang(); veBen(); bao(); };
    function them(t, x) { const v = { id: ++n, t, truc: null, mau: null, so: [], sel: new Set(), sort: "ten", chong: false, ten: "", ...x }; V.push(v); chon = v.id; ve(); return v; }
    el.querySelectorAll("[data-them]").forEach((b) => (b.onclick = () => { if (V.length >= 9) return say("Một trang chín hình là quá đủ. Xóa bớt rồi thêm."); them(b.dataset.them); }));
    let w0 = 0; new ResizeObserver((e) => { const w = Math.round(e[0].contentRect.width); if (w && Math.abs(w - w0) > 8) { w0 = w; veTrang(); } }).observe(trang);
    veTruong(); ve();
    return { hinh: () => V, them, tha, chon: (id) => { chon = id; ve(); }, xoahet() { V = []; chon = cheo = null; ve(); }, moi() { veTruong(); veTrang(); }, gia, bang: tinhBang, cheo: () => cheo };
  }
  window.Bi = { mount, TRUONG, TEN, GOP, LOAI };
})();
