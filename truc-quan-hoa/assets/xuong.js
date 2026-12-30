/* Xưởng vẽ biểu đồ: bảng số liệu sửa được, bảng điều khiển, hình vẽ và code Python.
   Xuong.mount(el, {bo, gon, onChange}) trả về {spec(), set(), khoa(b)}. gon: bản rút gọn dùng trong bài học. */
(function () {
  "use strict";
  const B = BieuDo, { esc, TYPES, PAL, DEF } = B;
  let uid = 0;
  function parse(text) {
    text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\n+$/, ""); const first = text.split("\n")[0];
    const sep = first.includes("\t") ? "\t" : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : first.includes(",") ? "," : "\t", rows = [[]]; let cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) { const c = text[i]; if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; } else if (c === '"' && cell === "") quoted = true; else if (c === sep) { rows[rows.length - 1].push(cell.trim()); cell = ""; } else if (c === "\n") { rows[rows.length - 1].push(cell.trim()); rows.push([]); cell = ""; } else cell += c; }
    rows[rows.length - 1].push(cell.trim()); return rows;
  }
  function mount(el, opt) {
    opt = opt || {}; const id = "x" + ++uid; let S, bo, live = true, tab = "mpl", timer;
    const clone = (k) => { const b = DuLieu.BO[k]; bo = k; S = { agg: "sum", size: null, group: null, frame: null, ...b.spec, ys: b.spec.ys.slice(), cols: b.cols.slice(), rows: b.rows.map((r) => r.slice()), o: { ...DEF, ...b.spec.o } }; };
    clone(opt.bo || "quy");
    el.classList.add("xuong"); if (opt.gon) el.classList.add("gon");
    el.innerHTML = `
      <div class="x-loai" role="group" aria-label="Loại biểu đồ"></div>
      <div class="x-chinh">
        <div class="x-hinh"><div class="x-thanh"><div class="seg" role="group" aria-label="Kiểu hiển thị"><button type="button" data-live="0">Biểu đồ tĩnh</button><button type="button" data-live="1">Biểu đồ động</button></div><span class="x-nut"><button class="btn" type="button" data-png>Tải ảnh PNG</button></span></div>
          <div class="x-khung"><div class="x-ve"></div></div><p class="x-meo"></p></div>
        <div class="x-chinhsua"></div>
      </div>
      <details class="x-bang" ${opt.gon ? "" : "open"}><summary>Bảng số liệu</summary><div class="row"><label class="x-chon">Bộ mẫu <select data-bo>${Object.entries(DuLieu.BO).map(([k, b]) => `<option value="${k}">${b.n}</option>`).join("")}</select></label><button class="btn" type="button" data-addr>Thêm dòng</button><button class="btn" type="button" data-addc>Thêm cột</button><label class="btn x-tep">Mở tệp CSV<input type="file" accept=".csv,.txt,.tsv"></label></div>
        <p class="note">Bấm vào ô để sửa. Dán thẳng từ Excel: bấm vào ô đầu tiên rồi nhấn Ctrl+V. Dán vào ô tiêu đề đầu tiên thì thay cả bảng. Số liệu chỉ nằm trên máy bạn, trang không gửi đi đâu.</p><div class="scroll x-o"></div></details>
      ${opt.gon ? "" : `<div class="x-code"><div class="x-thanh"><div class="seg" role="group" aria-label="Thư viện"><button type="button" data-tab="mpl">matplotlib (tĩnh)</button><button type="button" data-tab="px">plotly (động)</button></div></div><p class="note">Code này đổi theo mọi chỉnh sửa ở trên. Bấm chạy để Python vẽ ngay trên trang, hoặc chép về Anaconda.</p><div class="x-py"></div></div>`}`;
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
    let cell = null;
    const kinds = opt.types || Object.keys(TYPES);
    $(".x-loai").innerHTML = kinds.map((k) => `<button type="button" data-t="${k}"><svg viewBox="0 0 40 28" aria-hidden="true">${ICON[k]}</svg><span>${TYPES[k].n}</span></button>`).join("");
    $$("[data-t]").forEach((b) => (b.onclick = () => { const cu = S.type, moi = b.dataset.t, nh = (t) => (TYPES[t].noX ? t : TYPES[t].num ? 'so' : t === 'nhiet' ? t : t === 'tron' || t === 'vong' ? 'nhom' : 'nhom'); if (nh(cu) !== nh(moi)) S.o.xl = S.o.yl = ''; else if ((cu === 'thanh') !== (moi === 'thanh')) [S.o.xl, S.o.yl] = [S.o.yl, S.o.xl]; S.type = moi; fixRoles(); ui(); paint(); }));
    $$("[data-live]").forEach((b) => (b.onclick = () => { live = b.dataset.live === "1"; paint(); }));
    $("[data-png]").onclick = () => { const v = $(".x-ve"); if (v.data) Plotly.downloadImage(v, { format: "png", scale: 2, width: v.layout.width, height: v.layout.height, filename: "bieu-do" }); };
    $("[data-bo]").value = bo; $("[data-bo]").onchange = (e) => { clone(e.target.value); fixRoles(); table(); ui(); paint(); };
    $("[data-addr]").onclick = () => { S.rows.push(S.cols.map(() => "")); table(); paint(); };
    $("[data-addc]").onclick = () => { S.cols.push("Cột " + (S.cols.length + 1)); S.rows.forEach((r) => r.push("")); table(); ui(); paint(); };
    $(".x-tep input").onchange = async (e) => { const f = e.target.files[0]; if (f) replace(parse(await f.text())); e.target.value = ""; };

    const nums = () => S.cols.map((_, i) => i).filter((i) => B.isNum(S.rows, i));
    function fixRoles() {
      const T = TYPES[S.type], n = nums(), cats = S.cols.map((_, i) => i).filter((i) => !n.includes(i));
      if (T.num) { if (!n.includes(S.x)) S.x = n.find((i) => i !== S.ys[0] && i !== S.frame); if (S.x == null) S.x = n[0]; } else if (!T.noX && (S.x == null || !S.cols[S.x] || (n.includes(S.x) && cats.length))) S.x = cats[0] != null ? cats[0] : 0;
      S.ys = S.ys.filter((y) => y < S.cols.length && n.includes(y) && (T.noX || y !== S.x)); if (!S.ys.length) { const y = n.find((i) => i !== S.x && i !== S.frame); S.ys = y == null ? n.slice(0, 1) : [y]; }
      if (!T.multi) S.ys = S.ys.slice(0, 1);
      if (S.type === "nhiet" && S.ys.length < 2) S.ys = n.filter((i) => i !== S.x);
      if (T.size && !n.includes(S.size)) S.size = n.find((i) => i !== S.x && i !== S.ys[0] && i !== S.frame) ?? S.ys[0];
      if (S.group != null && S.group >= S.cols.length) S.group = null; if (S.frame != null && (S.frame >= S.cols.length || T.noX || S.type === "nhiet")) S.frame = null;
      if (S.o.hl !== "" && !S.rows.some((r) => String(r[S.x]) === S.o.hl)) S.o.hl = "";
    }
    function replace(g) {
      g = g.filter((r) => r.some((c) => c !== "")); if (!g.length) return; const w = Math.max(...g.map((r) => r.length)), head = g[0].some((c) => isNaN(B.num(c))) && g.length > 1;
      S.cols = (head ? g[0] : Array(w).fill("")).concat(Array(w).fill("")).slice(0, w).map((c, i) => c || "Cột " + (i + 1)); S.cols = S.cols.map((c, i) => (S.cols.indexOf(c) < i ? `${c} (${i + 1})` : c));
      S.rows = (head ? g.slice(1) : g).slice(0, 2000).map((r) => S.cols.map((_, i) => (r[i] == null ? "" : r[i]))); S.x = null; S.ys = []; S.size = S.group = S.frame = null; S.o.title = ""; S.o.xl = S.o.yl = ""; S.o.hl = ""; fixRoles();
      if (S.type !== "nhiet" && !TYPES[S.type].num && TYPES[S.type].multi) S.ys = nums().filter((i) => i !== S.x).slice(0, 4); fixRoles(); table(); ui(); paint();
    }
    function table() {
      const N = 150, box = $(".x-o");
      box.innerHTML = `<table class="luoi"><tr>${S.cols.map((c, j) => `<th contenteditable="true" spellcheck="false" data-h="${j}">${esc(c)}</th>`).join("")}<td></td></tr>${S.rows.slice(0, N).map((r, i) => `<tr>${S.cols.map((_, j) => `<td contenteditable="true" spellcheck="false" data-r="${i}" data-c="${j}">${esc(r[j] == null ? "" : r[j])}</td>`).join("")}<td class="xoa"><button type="button" data-del="${i}" aria-label="Xóa dòng ${i + 1}">Xóa</button></td></tr>`).join("")}</table>${S.rows.length > N ? `<p class="note">Đang hiện ${N} dòng đầu trong ${S.rows.length} dòng, hình vẽ dùng đủ mọi dòng.</p>` : ""}`;
    }
    $(".x-o").addEventListener("input", (e) => { const d = e.target.dataset, v = e.target.textContent.trim(); if (d.h != null) S.cols[d.h] = v || "Cột " + (+d.h + 1); else if (d.r != null) S.rows[d.r][d.c] = v; clearTimeout(timer); timer = setTimeout(() => { fixRoles(); ui(); paint(); }, 350); });
    $(".x-o").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); const d = e.target.dataset, n = d.h != null ? $(`[data-r="0"][data-c="${d.h}"]`) : $(`[data-r="${+d.r + 1}"][data-c="${d.c}"]`); if (n) n.focus(); } });
    $(".x-o").addEventListener("click", (e) => { const i = e.target.dataset.del; if (i != null) { S.rows.splice(+i, 1); table(); fixRoles(); ui(); paint(); } });
    $(".x-o").addEventListener("paste", (e) => {
      e.preventDefault(); const t = e.clipboardData.getData("text/plain"), g = t.includes("\t") || t.includes("\n") ? parse(t) : [[t.trim()]], d = e.target.closest("[contenteditable]").dataset;
      if (g.length === 1 && g[0].length === 1) return document.execCommand("insertText", false, g[0][0]);
      if (d.h === "0") return replace(g);
      const r0 = d.h != null ? -1 : +d.r, c0 = d.h != null ? +d.h : +d.c;
      g.forEach((row, i) => row.forEach((v, j) => { const r = r0 + i, c = c0 + j; while (S.cols.length <= c) { S.cols.push("Cột " + (S.cols.length + 1)); S.rows.forEach((x) => x.push("")); } if (r < 0) { S.cols[c] = v || S.cols[c]; return; } while (S.rows.length <= r) S.rows.push(S.cols.map(() => "")); S.rows[r][c] = v; })); table(); fixRoles(); ui(); paint();
    });

    /* Bảng điều khiển chỉ hiện thứ có tác dụng với loại đang chọn */
    function ui() {
      const T = TYPES[S.type], o = S.o, t = S.type, n = nums(), all = S.cols.map((_, i) => i), one = S.ys.length === 1, pie = t === "tron" || t === "vong", bar = t === "cot" || t === "thanh";
      const open = new Set($$(".x-chinhsua details").filter((d) => d.open).map((d) => d.dataset.k)), first = !$(".x-chinhsua details");
      const sel = (k, lab, list, v, none) => `<label class="f" for="${id}${k}">${lab}</label><select id="${id}${k}" data-k="${k}">${none ? `<option value="">${none}</option>` : ""}${list.map(([a, b]) => `<option value="${esc(a)}" ${String(v) === String(a) ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>`;
      const rng = (k, lab, a, b, st, u) => `<label class="f" for="${id}${k}">${lab} <output>${B.vn(o[k])}${u || ""}</output></label><input type="range" id="${id}${k}" data-o="${k}" data-u="${u || ""}" min="${a}" max="${b}" step="${st}" value="${o[k]}">`;
      const tx = (k, lab, ph) => `<label class="f" for="${id}${k}">${lab}</label><input type="text" id="${id}${k}" data-o="${k}" value="${esc(o[k])}" placeholder="${esc(ph || "")}">`;
      const ck = (k, lab) => `<label class="ck"><input type="checkbox" data-o="${k}" ${o[k] ? "checked" : ""}> ${lab}</label>`;
      const c = (l) => l.map((i) => [i, S.cols[i]]);
      const grp = (k, name, body) => `<details data-k="${k}" ${(first ? k === "a" || (k === "b" && !opt.gon) : open.has(k)) ? "open" : ""}><summary>${name}</summary><div>${body}</div></details>`;
      const dup = !T.noX && !T.num && S.frame == null && B.uniq(S.rows.map((r) => String(r[S.x]))).length < S.rows.length;
      $(".x-chinhsua").innerHTML =
        grp("a", "Dữ liệu", (T.noX ? "" : sel("x", T.x, c(T.num ? n : all), S.x)) + (T.multi ? `<p class="f" id="${id}ys">${T.y}</p><div class="x-ys" role="group" aria-labelledby="${id}ys">${n.filter((i) => T.noX || i !== S.x).map((i) => `<label class="ck"><input type="checkbox" data-y="${i}" ${S.ys.includes(i) ? "checked" : ""}> ${esc(S.cols[i])}</label>`).join("")}</div>` : sel("y", T.y, c(n), S.ys[0])) + (T.size ? sel("size", "Kích thước bong bóng", c(n), S.size) : "") + (T.group ? sel("group", "Tách màu theo nhóm", c(all.filter((i) => !n.includes(i) || i === S.frame)), S.group, "Không tách") : "") + (T.noX || t === "nhiet" ? "" : sel("frame", "Chuyển động theo cột", c(all.filter((i) => i !== S.x)), S.frame, "Không chuyển động")) + (dup ? sel("agg", "Nhiều dòng trùng nhóm thì", [["sum", "Cộng lại"], ["mean", "Lấy trung bình"]], S.agg) : "") + (bar || pie || t === "duong" ? sel("sort", "Sắp xếp", [["khong", "Theo bảng"], ["giam", "Giảm dần"], ["tang", "Tăng dần"]], o.sort) : "") + (bar && S.ys.length > 1 ? sel("mode", "Cách xếp nhiều cột số", [["nhom", "Đứng cạnh nhau"], ["chong", "Chồng lên nhau"], ["phantram", "Chồng 100%"]], o.mode) : "")) +
        grp("b", "Kích thước và chữ", rng("w", "Rộng", 3, 13, 0.5, " inch") + rng("h", "Cao", 2, 9, 0.2, " inch") + rng("font", "Cỡ chữ", 8, 24, 1) + tx("title", "Tiêu đề", "Nêu điều cần nhìn thấy") + (pie ? "" : tx("xl", "Tên trục ngang", "Tự lấy từ tên cột") + tx("yl", "Tên trục dọc", "Nhớ ghi đơn vị"))) +
        grp("c", "Màu và ký hiệu", (t === "nhiet" ? "" : sel("pal", "Bảng màu", Object.entries(PAL).map(([k, p]) => [k, p.n]), o.pal)) + ((bar && one) || pie ? sel("hl", "Chỉ nhấn một nhóm", B.uniq(S.rows.map((r) => String(r[S.x]))).slice(0, 60).map((v) => [v, v]), o.hl, "Không nhấn") : "") + (t === "nhiet" ? "" : rng("op", "Độ đậm", 0.1, 1, 0.05)) + (["duong", "diem", "bong", "hop"].includes(t) ? rng("marker", "Cỡ điểm", t === "duong" ? 0 : 3, 18, 1) : "") + (["duong", "vung", "matdo", "hop"].includes(t) ? rng("line", "Độ dày nét", 0.5, 8, 0.5) : "") + (t === "duong" ? sel("dash", "Kiểu nét", [["solid", "Liền"], ["dash", "Gạch"], ["dot", "Chấm"]], o.dash) + ck("smooth", "Nối bằng đường cong") : "") + (t === "vong" ? rng("hole", "Lỗ ở giữa", 0.2, 0.85, 0.05) : "") + (bar ? rng("gap", "Khe giữa các nhóm", 0, 0.8, 0.05) : "") + (t === "hist" ? rng("bins", "Số khoảng chia", 2, 40, 1) : "") + (t === "matdo" ? rng("bw", "Độ rộng cửa sổ", 0.2, 3, 0.1, " lần") : "") + ck("labels", "Ghi số lên hình") + (T.num ? ck("trend", "Thêm đường xu hướng") : "")) +
        grp("d", "Trục, lưới, chú giải", (pie || t === "nhiet" ? "" : ck("grid", "Đường lưới")) + (bar || t === "duong" ? ck("zero", "Trục giá trị bắt đầu từ 0") + tx("min", "Hoặc bắt đầu từ số khác", "Để trống nếu không cần") : "") + sel("legend", "Chú giải", [["tren", "Phía trên"], ["phai", "Bên phải"], ["an", "Ẩn"]], o.legend));
      $$(".x-loai button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t));
      $(".x-meo").innerHTML = `<b>${T.use}</b> ${T.tip}`;
    }
    $(".x-chinhsua").addEventListener("input", (e) => {
      const i = e.target, k = i.dataset.o; if (!k) return;
      S.o[k] = i.type === "checkbox" ? i.checked : i.type === "range" ? +i.value : i.value;
      if (i.type === "range") $(`label[for="${i.id}"] output`).textContent = B.vn(+i.value) + i.dataset.u;
      clearTimeout(timer); timer = setTimeout(paint, i.type === "text" ? 250 : 30);
    });
    $(".x-chinhsua").addEventListener("change", (e) => {
      const i = e.target, k = i.dataset.k, v = i.value === "" ? null : +i.value;
      if (i.dataset.y != null) { S.ys = $$("[data-y]").filter((x) => x.checked).map((x) => +x.dataset.y); if (!S.ys.length) { i.checked = true; S.ys = [+i.dataset.y]; } }
      else if (!k) return; else if (k === "y") { S.ys = [v]; S.o.xl = S.o.yl = ""; } else if (["x", "size", "group", "frame"].includes(k)) { S[k] = v; if (k === "x") S.o.xl = S.o.yl = ""; } else if (k === "agg") S.agg = i.value; else S.o[k] = i.value;
      const fid = i.id; fixRoles(); ui(); if (fid && document.getElementById(fid)) document.getElementById(fid).focus(); paint();
    });
    async function paint() {
      $$("[data-live]").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.live === "1") === live));
      const g = $(".x-ve"); await B.ve(g, S, opt.gon ? { live, fit: 0.62 } : { live });
      if (!opt.gon) { const code = () => (tab === "mpl" ? B.py(S) : B.pyDong(S)); if (!cell) cell = May.cell($(".x-py"), { code: code() }); else cell.set(code()); $$("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === tab)); }
      if (opt.onChange) opt.onChange(S);
    }
    $$("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; paint(); }));
    if (opt.gon) { let w = 0; new ResizeObserver(() => { const x = $(".x-ve").clientWidth; if (x && Math.abs(x - w) > 8) { w = x; paint(); } }).observe($(".x-khung")); }
    fixRoles(); table(); ui(); paint();
    return { spec: () => S, set(k, f) { clone(k); if (f) f(S); $("[data-bo]").value = k; fixRoles(); table(); ui(); paint(); } };
  }
  const ICON = {
    cot: '<path d="M5 25V14h6v11zM15 25V5h6v20zM25 25V10h6v15z" fill="currentColor"/>', thanh: '<path d="M5 3h29v6H5zM5 11h19v6H5zM5 19h12v6H5z" fill="currentColor"/>',
    duong: '<path d="M4 21l9-9 8 5 14-13" fill="none" stroke="currentColor" stroke-width="3"/>', vung: '<path d="M4 25v-7l9-8 9 5 13-11v21z" fill="currentColor"/>',
    tron: '<circle cx="20" cy="14" r="11" fill="currentColor" opacity=".45"/><path d="M20 14V3a11 11 0 0 1 9 17z" fill="currentColor"/>', vong: '<circle cx="20" cy="14" r="9" fill="none" stroke="currentColor" stroke-width="5" opacity=".45"/><path d="M20 5a9 9 0 0 1 8 13" fill="none" stroke="currentColor" stroke-width="5"/>',
    diem: '<g fill="currentColor"><circle cx="8" cy="21" r="2.6"/><circle cx="15" cy="15" r="2.6"/><circle cx="21" cy="18" r="2.6"/><circle cx="26" cy="9" r="2.6"/><circle cx="33" cy="6" r="2.6"/></g>', bong: '<g fill="currentColor"><circle cx="11" cy="19" r="6"/><circle cx="24" cy="9" r="4"/><circle cx="33" cy="18" r="3"/></g>',
    hist: '<path d="M4 25v-5h6v5zM10 25V13h6v12zM16 25V4h6v21zM22 25V10h6v15zM28 25v-7h6v7z" fill="currentColor"/>', matdo: '<path d="M3 25c9 0 9-20 16-20s8 20 18 20z" fill="currentColor"/>',
    hop: '<path d="M20 2v6M20 21v5M12 8h16v13H12zM12 14h16" fill="none" stroke="currentColor" stroke-width="2.4"/>', nhiet: '<g fill="currentColor"><path d="M6 3h8v7H6z" opacity=".3"/><path d="M16 3h8v7h-8z"/><path d="M26 3h8v7h-8z" opacity=".55"/><path d="M6 12h8v7H6z" opacity=".7"/><path d="M16 12h8v7h-8z" opacity=".4"/><path d="M26 12h8v7h-8z"/></g>',
  };
  window.Xuong = { mount, parse, ICON };
})();
