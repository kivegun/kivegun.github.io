(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part } = UI, { rand, pick, esc, say, hat, muc, vong } = CNS;
  const B = window.KPDL[19];
  chapter(19);

  part(function () {
    const T = [["Tin nhắn từ số lạ", "Mẹ ơi, máy con rơi vỡ rồi, con nhắn nhờ máy bạn. Con cần đóng tiền viện phí cho bạn cùng phòng, mẹ chuyển giúp con 5 triệu vào tài khoản này nha. Mẹ đừng gọi, con đang trong phòng cấp cứu.", "Lòng trắc ẩn, cộng thêm câu chặn đường kiểm tra: đừng gọi. Gọi ngay vào số cũ của con, hoặc bạn cùng phòng của con."], ["Email, người gửi: hotro@ngan-hang.example.com", "Tài khoản của quý khách sẽ bị khóa sau 15 phút. Nhập số thẻ và mã OTP tại đường dẫn dưới đây để xác minh.", "Sợ hãi và uy quyền. Đừng bấm. Tự mở ứng dụng ngân hàng hoặc gọi số in sau thẻ."], ["Tin nhắn trên mạng xã hội", "Trang của bạn được chọn nhận gói quà 2 triệu. Chỉ còn 3 suất. Nhập mật khẩu để nhận.", "Lòng tham và sự khan hiếm giả. Không ai cần mật khẩu của bạn để tặng quà."]];
    const el = $("#bay"); let i = 0;
    const ve = () => { const t = T[i]; el.innerHTML = `<div class="thu"><small>${t[0]}</small>${t[1]}</div><div class="say" aria-live="polite"><p>Bạn thấy muốn làm gì đầu tiên?</p></div><div class="row"><button class="btn main" type="button">Xem cách gỡ</button><button class="btn" type="button">Tin khác</button></div>`; const [a, b] = $$(".btn", el); a.onclick = () => { say($(".say", el), t[2], "ok"); a.disabled = true; }; b.onclick = () => { i = (i + 1) % T.length; ve(); }; }; ve();
  });
  deck($("#g-hopthu"), "hopthu", `Mỗi lượt có 10 tin. Có tin dùng nhiều bẫy cùng lúc, hãy chọn cái bẫy chính. Cũng có tin bình thường.`, () => shuffle([B.SO, B.THAM, B.UY, B.TRAC, B.BT].flatMap((k) => draw("hopthu", B.hopthu.filter((q) => q.a === k), 2))).map((q) => ({ ...q, q: `<span class="thu" style="display:block">${q.q}</span>` })), [B.SO, B.THAM, B.UY, B.TRAC, B.BT]);

  /* Mật khẩu: ước lượng số bit, tính ngay trên máy */
  part(function () {
    const HAY = /^(123456789?0?|12345678|password|matkhau|qwerty\w*|iloveyou|anhyeuem|emyeuanh|admin|abc123|111111|000000|123123)$/i;
    const O = "b c d g h kh l m n ng nh ph r s t th tr v x ch".split(" "), V = "an am ang anh ai ao au ay en eo im in on ong oi um un ung ui o a u".split(" ");
    const do_ = (s) => {
      if (!s) return [0, "Chưa có gì để đo."]; if (HAY.test(s)) return [3, "Nằm trong danh sách mật khẩu hay gặp, bị thử đầu tiên."];
      const w = s.split(/[\s._-]+/).filter(Boolean); if (w.length >= 3 && w.every((x) => /^\p{L}{1,12}$/u.test(x))) return [new Set(w.map((x) => x.toLowerCase())).size * 8.8, `Cụm ${w.length} tiếng, tính như chọn ngẫu nhiên. Nếu là câu hát, câu thơ quen thì yếu hơn nhiều.`];
      const m = s.match(/^(\p{L}+)(\d*)([^\p{L}\d]*)$/u); if (m && m[1].length <= 12 && (m[2] || m[3] || m[1].length < 9)) { const nam = /^(19|20)\d\d$/.test(m[2]); return [13 + (nam ? 6.6 : m[2].length * 3.3) + m[3].length * 4, `Kiểu một từ${m[2] ? (nam ? ", thêm năm" : ", thêm số") : ""}${m[3] ? ", thêm ký hiệu" : ""}. Phần mềm dò mật khẩu thử kiểu này rất sớm.`]; }
      if (/^\d+$/.test(s)) return [s.length * 3.32 * (s.length >= 6 && s.length <= 11 ? 0.8 : 1), "Toàn số. Nếu là ngày sinh, số điện thoại thì còn yếu hơn."];
      const p = (/[a-z]/.test(s) ? 26 : 0) + (/[A-Z]/.test(s) ? 26 : 0) + (/\d/.test(s) ? 10 : 0) + (/[^A-Za-z0-9]/.test(s) ? 32 : 0); return [Math.min(s.length, new Set(s).size * 1.5) * Math.log2(p || 26), "Tính như chuỗi ký tự ngẫu nhiên. Có từ quen bên trong thì thực tế yếu hơn."];
    };
    const tg = (x) => { if (x < 1) return "dưới 1 giây"; for (const [n, k] of [["năm", 31557600], ["ngày", 86400], ["giờ", 3600], ["phút", 60], ["giây", 1]]) if (x >= k) { const v = x / k; return n === "năm" && v > 1e6 ? "hơn 1 triệu năm" : `${vn(v)} ${n}`; } };
    const go = () => { const s = $("#mk-i").value, [b, l] = do_(s), n = 2 ** b / 2, a = n / 1e10, c = n / 1e4; $("#mk-k").innerHTML = `<span>Độ dài <b>${s.length}</b></span><span>Dò ra, nơi lưu cẩu thả <b>${s ? tg(a) : "–"}</b></span><span>Dò ra, nơi lưu cẩn thận <b>${s ? tg(c) : "–"}</b></span>`; say($("#mk-s"), `${l}${s && s.length < 15 ? " Ngắn hơn 15 ký tự." : ""}`, !s ? "" : b >= 50 && s.length >= 15 ? "ok" : "no"); };
    $("#mk-m").innerHTML = ["Hue2026@", "matkhau", "0905123456", "T7#kq9!Lm2", "cam lung mua tre song"].map((x) => `<button class="btn" type="button">${x}</button>`).join(""); $$("#mk-m .btn").forEach((b) => (b.onclick = () => { $("#mk-i").value = b.textContent; go(); }));
    $("#mk-t").onclick = () => { const r = crypto.getRandomValues(new Uint32Array(12)), w = []; for (let i = 0; i < 6; i++) w.push(O[r[2 * i] % O.length] + V[r[2 * i + 1] % V.length]); $("#mk-i").value = w.join(" "); go(); }; $("#mk-i").oninput = go; go();
  });
  deck($("#g-nhaycam"), "nhaycam", `Mỗi lượt có 9 mục, phân loại theo danh mục của Nghị định 356/2025/NĐ-CP.`, () => shuffle([B.CB, B.NC, B.KO].flatMap((k) => draw("nhaycam", B.nhaycam.filter((q) => q.a === k), 3))), [B.CB, B.NC, B.KO]);

  /* Ẩn danh hóa */
  const PH = [["Phú Xuân", "Bờ Bắc"], ["Kim Long", "Bờ Bắc"], ["Vỹ Dạ", "Bờ Nam"], ["An Cựu", "Bờ Nam"]], HO = "Nguyễn Trần Lê Phạm Hoàng Phan Võ Đặng Bùi Đỗ Hồ Ngô".split(" ");
  const COT = { ten: ["Họ tên", ["Giữ nguyên", "Thay bằng mã", "Bỏ cột"]], sdt: ["Điện thoại", ["Giữ nguyên", "Bỏ cột"]], tuoi: ["Tuổi", ["Đúng tuổi", "Nhóm 5 tuổi", "Nhóm 10 tuổi", "Bỏ cột"]], noi: ["Nơi ở", ["Phường", "Bờ Bắc, bờ Nam", "Bỏ cột"]], gioi: ["Giới tính", ["Giữ nguyên", "Bỏ cột"]] };
  const taobang = (r) => Array.from({ length: 12 }, (_, i) => ({ ten: `${HO[i]} ${"ABCDEGHKLMNP"[i]}`, sdt: `0900 000 1${String(10 + i * 7).padStart(2, "0")}`, tuoi: 20 + Math.floor(r() * 30), noi: Math.floor(r() * 4), gioi: r() < 0.55 ? "Nữ" : "Nam", chi: 100 + Math.floor(r() * 40) * 10 }));
  const nhom = (t, n) => { const a = Math.floor(t / n) * n; return `${a} đến ${a + n - 1}`; };
  const hien = (d, s) => ({ tuoi: [String(d.tuoi), nhom(d.tuoi, 5), nhom(d.tuoi, 10), ""][s.tuoi], noi: [PH[d.noi][0], PH[d.noi][1], ""][s.noi], gioi: [d.gioi, ""][s.gioi] });
  const demk = (D, s) => { const m = {}; const k = D.map((d) => Object.values(hien(d, s)).join("|")); k.forEach((x) => (m[x] = (m[x] || 0) + 1)); const n = k.map((x) => m[x]); return { n, k: Math.min(...n) }; };
  function anbang(el, D, s, bao) {
    const id = "ab" + Math.random().toString(36).slice(2, 7);
    el.innerHTML = `<div class="doi">${Object.entries(COT).map(([k, [t, o]]) => `<div><label class="f" for="${id}${k}">${t}</label><select id="${id}${k}" data-k="${k}">${o.map((x, i) => `<option value="${i}">${x}</option>`).join("")}</select></div>`).join("")}</div><div class="kq"></div><div class="scroll"><table class="nho"></table></div>`;
    const ve = () => { const { n, k } = demk(D, s); $("table", el).innerHTML = `<tr><th>Họ tên</th><th>Điện thoại</th><th>Tuổi</th><th>Nơi ở</th><th>Giới tính</th><th>Chi tiêu tháng (nghìn đồng)</th><th>Số người giống nhau</th></tr>` + D.map((d, i) => { const h = hien(d, s), o = (x) => (x ? `<td>${x}</td>` : '<td class="xoa">bỏ</td>'); return `<tr>${o([d.ten, "K" + String(i + 1).padStart(2, "0"), ""][s.ten])}${o([d.sdt, ""][s.sdt])}${o(h.tuoi)}${o(h.noi)}${o(h.gioi)}<td class="num">${vn(d.chi)}</td><td class="${n[i] < 3 ? "na" : "num"}">${n[i]}${n[i] === 1 ? ", lộ" : ""}</td></tr>`; }).join(""); if (bao) bao(k, n.filter((x) => x === 1).length, $(".kq", el)); };
    $$("select", el).forEach((x) => (x.onchange = () => { s[x.dataset.k] = +x.value; ve(); })); ve();
  }
  part(function () { const s = { ten: 0, sdt: 0, tuoi: 0, noi: 0, gioi: 0 }; anbang($("#ad"), taobang(hat(11)), s, (k, lo, e) => { e.className = "kq say"; const id = s.ten === 0 || s.sdt === 0; say(e, id ? "Còn họ tên hoặc số điện thoại, ai cũng bị nhận ra." : lo ? `Đã bỏ tên và số điện thoại, nhưng ${lo} người vẫn là duy nhất trong bảng, k = 1.` : `k = ${k}. ${k >= 3 ? "Mỗi người lẫn vào ít nhất hai người khác. Xem lại bảng còn dùng được cho câu hỏi của bạn không." : "Chưa ai là duy nhất, nhưng nhóm còn nhỏ."}`, id || lo ? "no" : k >= 3 ? "ok" : ""); e.classList.add("kq"); }); });
  vong($("#g-andanh"), "andanh", "Có 3 yêu cầu, mỗi yêu cầu một bảng khác. Xử lý để không ai bị nhận ra (k từ 3 trở lên) mà vẫn trả lời được câu hỏi nghiên cứu.", () => shuffle([["tuoi", "Chi tiêu khác nhau thế nào giữa các nhóm tuổi? Nhóm 10 tuổi là đủ.", (s) => s.tuoi <= 2], ["noi", "Khách ở bờ Bắc và bờ Nam sông Hương chi tiêu khác nhau không?", (s) => s.noi <= 1], ["gioi", "Nam và nữ chi tiêu khác nhau không?", (s) => s.gioi === 0]]).map(([m, q, can]) => ({ ve(k, xong) {
    let D, L; do { D = taobang(Math.random); L = []; for (let t = 0; t < 4; t++) for (let n = 0; n < 3; n++) for (let g = 0; g < 2; g++) { const s = { tuoi: t, noi: n, gioi: g }; if (can(s) && demk(D, s).k >= 3) L.push(s); } } while (!L.length);
    const s = { ten: 0, sdt: 0, tuoi: 0, noi: 0, gioi: 0 }; k.innerHTML = `<p class="card-q">${q}</p><div></div><div class="row"><button class="btn main" type="button">Chấm</button></div>`; anbang($("div", k), D, s);
    $(".btn.main", k).onclick = (e) => { const v = [["Không còn họ tên, số điện thoại", s.ten > 0 && s.sdt > 0], [`k = ${demk(D, s).k}, cần từ 3`, demk(D, s).k >= 3], ["Vẫn trả lời được câu hỏi", can(s)]], d = v.filter((x) => x[1]).length, c = L.sort((a, b) => a.tuoi + a.noi + a.gioi - b.tuoi - b.noi - b.gioi)[0]; e.currentTarget.parentElement.hidden = true; $$("select", k).forEach((x) => (x.disabled = true)); const giu = !(s.ten || s.sdt || s.tuoi || s.noi || s.gioi); xong(giu ? 0 : d / 3, `${muc(v)}<p>Một cách làm được: tuổi ${COT.tuoi[1][c.tuoi].toLowerCase()}, nơi ở ${COT.noi[1][c.noi].toLowerCase()}, giới tính ${COT.gioi[1][c.gioi].toLowerCase()}.</p>`, "ad-" + m); };
  } })));

  /* Đồng hồ 20-20-20 */
  part(function () {
    const g = $("#dh-g"), b = $("#dh-b"), s = $("#dh-s"), goc = document.title; let het = 0, con = 1200000, chay = 0, nghi = false;
    const viet = (m) => { const x = Math.max(0, Math.ceil(m / 1000)); return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
    const nhip = () => { con = het - Date.now(); if (con <= 0) { nghi = !nghi; con = nghi ? 20000 : 1200000; het = Date.now() + con; s.textContent = nghi ? "Nhìn ra xa khoảng 6 mét cho tới khi hết giờ." : "Làm việc tiếp, 20 phút nữa nhắc lại."; document.title = nghi ? "Nhìn ra xa 20 giây" : goc; } g.textContent = viet(con); };
    b.onclick = () => { if (chay) { clearInterval(chay); chay = 0; b.textContent = "Tiếp tục"; } else { het = Date.now() + con; chay = setInterval(nhip, 250); b.textContent = "Tạm dừng"; } };
    $("#dh-x").onclick = () => { clearInterval(chay); chay = 0; nghi = false; con = 1200000; b.textContent = "Bắt đầu"; g.textContent = viet(con); document.title = goc; };
    const h = $("#dh-h"), t = () => { const v = +h.value; $("#dh-ho").textContent = `${vn(v, v % 1 ? 1 : 0)} giờ`; say($("#dh-k"), v ? `Một năm là ${vn(v * 365)} giờ, bằng ${vn((v * 365) / 24)} ngày đêm liền. Tính theo tuần học 40 giờ thì được ${vn((v * 365) / 40)} tuần.` : "Hiếm có. Hãy mở mục thời gian sử dụng trong điện thoại để chắc rằng con số này đúng."); }; h.oninput = t; t();
  });

  deck($("#g-liemchinh"), "liemchinh", `Mỗi lượt có 9 tình huống. Hỏi: người đọc có bị hiểu sai về ai đã làm phần nào không?`, () => shuffle([B.DUOC, B.GHI, B.VP].flatMap((k) => draw("liemchinh", B.liemchinh.filter((q) => q.a === k), 3))), [B.DUOC, B.GHI, B.VP]);
  part(function () {
    const I = ["a", "b", "c"].map((k) => $("#mp-" + k));
    const go = () => {
      const [a, b, c] = I.map((x) => +x.value); I.forEach((x) => ($("output", x.previousElementSibling).textContent = x.value + "%"));
      const ai = Math.round(200 * a / 100), ng = 200 - ai, bat = Math.round(ai * b / 100), oan = Math.round(ng * c / 100), M = { r: "#178a66", o: "#d9701a", l: "#96306f", n: "#cfd8e6" }, ds = [["l", ai - bat], ["r", bat], ["o", oan], ["n", ng - oan]].flatMap(([k, n]) => Array(n).fill(k));
      $("#mp-v").innerHTML = `<svg class="ve" viewBox="0 0 400 236" role="img" aria-label="${bat} bài AI bị bắt đúng, ${oan} bài của người bị oan">${ds.map((k, i) => `<rect x="${12 + (i % 20) * 19}" y="${12 + Math.floor(i / 20) * 16}" width="16" height="13" rx="2" fill="${M[k]}"/>`).join("")}${[["r", "AI, bắt đúng", bat, 12, 194], ["l", "AI, lọt qua", ai - bat, 205, 194], ["o", "người viết, bị oan", oan, 12, 218], ["n", "người viết, không sao", ng - oan, 205, 218]].map(([k, t, n, x, y]) => `<rect x="${x}" y="${y - 11}" width="12" height="12" rx="2" fill="${M[k]}"/><text x="${x + 18}" y="${y}">${t}: ${n}</text>`).join("")}</svg>`;
      say($("#mp-s"), bat + oan ? `Máy gắn cờ ${bat + oan} bài, trong đó ${oan} bài do người viết: ${vn((oan / (bat + oan)) * 100)}% số cờ là oan.${oan > bat ? " Bốc một bài bị gắn cờ, khả năng cao đó là người bị oan." : ""}` : "Không bài nào bị gắn cờ.", oan > bat ? "no" : "");
    };
    I.forEach((x) => (x.oninput = go)); go();
  });
  sheet($("#g-detector"), "detector", () => {
    let n, a, b, c, ai, ng, bat, oan;
    do { n = pick([200, 400, 500, 1000]); a = pick([5, 10, 20, 25]); b = pick([80, 90, 100]); c = pick([5, 10, 20]); ai = (n * a) / 100; ng = n - ai; bat = (ai * b) / 100; oan = (ng * c) / 100; } while (bat % 1 || oan % 1);
    return { de: `<p>Một khoa nhận <b>${vn(n)}</b> bài. Thật ra <b>${a}%</b> do AI viết. Máy phát hiện bắt đúng <b>${b}%</b> bài AI, và gắn cờ nhầm <b>${c}%</b> bài do người viết.</p>`,
      items: [{ id: "dt-lot", n: "Số bài AI lọt qua", v: ai - bat }, { id: "dt-oan", n: "Số bài của người bị gắn cờ oan", v: oan }, { id: "dt-co", n: "Tổng số bài bị gắn cờ", v: bat + oan }, { id: "dt-ti", n: "Trong số bị gắn cờ, bao nhiêu phần trăm là oan (ghi dạng 12,5)", v: (oan / (bat + oan)) * 100, pct: 1 }],
      why: `<p>Bài AI: ${vn(ai)}, bắt được ${vn(bat, bat % 1 ? 1 : 0)}. Bài người viết: ${vn(ng)}, oan ${vn(oan, oan % 1 ? 1 : 0)}. Tỉ lệ oan: ${vn(oan, 1)} / ${vn(bat + oan, 1)} = ${vn((oan / (bat + oan)) * 100, 2)}%. Nhầm có ${c}% mà số cờ oan nhiều đến vậy, vì phần lớn bài là của người viết thật.</p>` };
  });
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
