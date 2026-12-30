(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part } = UI, { rand, pick, esc, say, hat, vong, soi } = CNS;
  const B = window.KPDL[16];
  chapter(16);

  /* ---- Mô hình ngôn ngữ tí hon: đếm cụm đứng sau các cụm trước, thiếu thì lùi về ngữ cảnh ngắn hơn ---- */
  const CAU = [
    ["Huế|nằm bên|sông|Hương", 4], ["Hà Nội|nằm bên|sông|Hồng", 3], ["Đà Nẵng|nằm bên|sông|Hàn", 3], ["Cần Thơ|nằm bên|sông|Hậu", 2],
    ["Huế|là|cố đô của|triều Nguyễn", 4], ["Hà Nội|là|thủ đô của|Việt Nam", 5], ["Huế|là|thành phố|trực thuộc trung ương", 1], ["Đà Nẵng|là|thành phố|trực thuộc trung ương", 2], ["Cần Thơ|là|thành phố|trực thuộc trung ương", 2],
    ["Huế|nổi tiếng với|bún bò", 3], ["Hà Nội|nổi tiếng với|phở", 3], ["Cần Thơ|nổi tiếng với|chợ nổi", 2], ["Đà Nẵng|nổi tiếng với|cầu Rồng", 2],
  ].map(([c, n]) => [c.split("|").concat("."), n]);
  const DUNG = new Set(CAU.map((c) => c[0].join("|"))); DUNG.add("Quảng Ngãi|nằm bên|sông|Trà Khúc|.");
  const DEM = {}; CAU.forEach(([w, n]) => { for (let i = 1; i < w.length; i++) for (let k = 1; k <= 3 && k <= i; k++) { const c = w.slice(i - k, i).join("|"); (DEM[c] = DEM[c] || {})[w[i]] = ((DEM[c] || {})[w[i]] || 0) + n; } });
  const NOI = {}; CAU.forEach(([w, n]) => (NOI[w[1]] = (NOI[w[1]] || 0) + n));
  function sau(cau, bac, t) {
    let d = null, dai = 0; for (let k = Math.min(bac, cau.length); k >= 1 && !d; k--) { d = DEM[cau.slice(-k).join("|")]; dai = k; }
    if (!d) { d = NOI; dai = 0; }
    const e = Object.entries(d), mx = Math.max(...e.map((x) => x[1])); let w;
    if (t < 0.05) { const top = e.filter((x) => x[1] === mx); w = e.map((x) => (x[1] === mx ? 1 / top.length : 0)); } else { w = e.map((x) => Math.pow(x[1] / mx, 1 / t)); const s = w.reduce((a, b) => a + b, 0); w = w.map((x) => x / s); }
    return { ds: e.map((x, i) => [x[0], w[i]]).sort((a, b) => b[1] - a[1]), dai };
  }
  const boc = (ds) => { let r = Math.random(); for (const [w, p] of ds) if ((r -= p) <= 0) return w; return ds[0][0]; };
  const chu = (c) => c.join(" ").replace(" .", ".");
  const dg = (c) => (DUNG.has(c.join("|")) ? ["Câu này đúng.", "ok"] : ["Câu này sai, mà đọc lên vẫn xuôi. Mô hình không có bước nào kiểm tra sự thật.", "no"]);
  const thanh = (el, ds, bam) => { el.innerHTML = ds.map(([w, p]) => `<button type="button">${w === "." ? "kết thúc câu" : w}</button><i style="width:${Math.max(p * 100, 0.5)}%"></i><span class="num">${vn(p * 100)}%</span>`).join(""); $$("button", el).forEach((b, i) => (b.onclick = () => bam(ds[i][0]))); };

  part(function () {
    const el = $("#nt0"); let c = ["Huế"];
    el.innerHTML = `<p class="dang" aria-live="polite"></p><div class="xs"></div><div class="row"><button class="btn main" type="button">Để máy viết tiếp</button><button class="btn" type="button">Câu mới</button></div><p class="note"></p>`;
    const [m, l] = $$(".row .btn", el);
    const ve = () => { const x = c[c.length - 1] === "."; $(".dang", el).textContent = chu(c) + (x ? "" : " …"); m.disabled = x; if (x) { $(".xs", el).innerHTML = ""; $(".note", el).textContent = dg(c)[0]; } else { $(".note", el).textContent = "Mô hình này chỉ nhìn cụm cuối cùng để đoán cụm tiếp theo."; thanh($(".xs", el), sau(c, 1, 1).ds.slice(0, 5), them); } };
    const them = (w) => { c.push(w); ve(); };
    m.onclick = () => them(boc(sau(c, 1, 1).ds)); l.onclick = () => { c = [pick(["Huế", "Đà Nẵng", "Hà Nội", "Cần Thơ"])]; ve(); }; ve();
  });
  part(function () {
    const D = $("#nt-dau"), T = $("#nt-t"); let c, bac = 1;
    D.innerHTML = ["Huế", "Đà Nẵng", "Hà Nội", "Cần Thơ", "Quảng Ngãi"].map((x) => `<option value="${x}">${x}${x === "Quảng Ngãi" ? " (không có trong dữ liệu học)" : ""}</option>`).join("");
    $("#nt-bac").innerHTML = [[1, "Một cụm"], [2, "Hai cụm"], [3, "Ba cụm"]].map((x) => `<button class="btn" type="button" data-b="${x[0]}">${x[1]}</button>`).join("");
    $("#nt-kho").innerHTML = "<ul>" + CAU.map(([w, n]) => `<li>${chu(w)} (${n} lần)</li>`).join("") + "</ul>";
    const s = $("#nt-s");
    const ve = () => {
      $("#nt-to").textContent = vn(+T.value, 1); $$("#nt-bac .btn").forEach((b) => { const o = +b.dataset.b === bac; b.classList.toggle("main", o); b.setAttribute("aria-pressed", o); });
      const x = c[c.length - 1] === "."; $("#nt-cau").textContent = chu(c) + (x ? "" : " …"); $("#nt-1").disabled = $("#nt-het").disabled = x;
      if (x) { $("#nt-xs").innerHTML = ""; const d = dg(c); say(s, d[0], d[1]); return; }
      const r = sau(c, bac, +T.value); thanh($("#nt-xs"), r.ds, (w) => { c.push(w); ve(); });
      say(s, r.dai === 0 ? "Chưa từng gặp cụm này trong dữ liệu. Máy đoán theo những cụm hay gặp nhất nói chung." : r.dai < Math.min(bac, c.length) ? `Chưa từng gặp cả ${Math.min(bac, c.length)} cụm đi liền nhau, máy lùi về nhìn ${r.dai} cụm cuối và vẫn đoán.` : `Xác suất tính từ những câu có "${c.slice(-r.dai).join(" ")}".`);
    };
    const moi = () => { c = [D.value]; ve(); };
    const het = (c0) => { const k = c0.slice(); while (k[k.length - 1] !== "." && k.length < 9) k.push(boc(sau(k, bac, +T.value).ds)); return k; };
    D.onchange = moi; $("#nt-lai").onclick = moi; T.oninput = ve; $$("#nt-bac .btn").forEach((b) => (b.onclick = () => { bac = +b.dataset.b; ve(); }));
    $("#nt-1").onclick = () => { c.push(boc(sau(c, bac, +T.value).ds)); ve(); }; $("#nt-het").onclick = () => { c = het(c); ve(); };
    $("#nt-100").onclick = () => { const S = {}; let n = 0; for (let i = 0; i < 200; i++) { const k = het([D.value]); if (!DUNG.has(k.join("|"))) { n++; const t = chu(k); S[t] = (S[t] || 0) + 1; } } const v = Object.entries(S).sort((a, b) => b[1] - a[1]).slice(0, 4); say(s, `<p>${n}/200 câu sai${v.length ? ", hay gặp nhất:" : "."}</p>${v.length ? `<ul>${v.map((x) => `<li>${x[0]} (${x[1]} lần)</li>`).join("")}</ul>` : ""}`, n ? "no" : "ok"); };
    moi();
  });

  deck($("#g-aihay"), "aihay", `Mỗi lượt có 10 việc. Hỏi: có ai viết sẵn luật này không, hay máy phải tự rút ra từ ví dụ?`, () => shuffle([B.LUAT, B.HOC].flatMap((k) => draw("aihay", B.aihay.filter((q) => q.a === k), 5))), [B.LUAT, B.HOC]);
  deck($("#g-baitoan"), "baitoan", `Mỗi lượt có 8 bài toán. Nhìn vào Y để quyết định.`, () => shuffle([B.PL, B.HQ, B.CUM, B.SINH].flatMap((k) => draw("baitoan", B.baitoan.filter((q) => q.a === k), 2))), [B.PL, B.HQ, B.CUM, B.SINH]);

  /* ---- Lọc tin nhắn bằng Naive Bayes ---- */
  part(function () {
    const L = [
      ["Tài khoản ngân hàng của bạn bị khóa, bấm link để mở lại ngay", 1], ["Chúc mừng bạn trúng thưởng xe máy, bấm link nhận quà", 1], ["Công an đang điều tra bạn, chuyển tiền vào tài khoản này để xác minh", 1], ["Việc nhẹ lương cao, làm tại nhà, nhận tiền ngay hôm nay", 1], ["Con anh bị tai nạn cấp cứu, chuyển tiền viện phí gấp", 1], ["Đơn hàng của bạn bị giữ, trả phí qua link để nhận lại", 1], ["Cho vay nhanh không cần thế chấp, bấm link nhận tiền", 1], ["Gửi mã OTP để xác minh tài khoản, nếu không sẽ bị khóa", 1],
      ["Chiều nay lớp mình học ở phòng B2 nhé", 0], ["Mẹ ơi tối nay con về muộn, mẹ ăn cơm trước nhé", 0], ["Nhóm mình họp lúc 7 giờ, nhớ mang slide", 0], ["Thầy đã gửi tài liệu chương 3 lên lớp học", 0], ["Cuối tuần đi cà phê không, quán cũ nhé", 0], ["Mình chuyển tiền ăn trưa cho bạn rồi đó", 0], ["Bạn nhận bài tập nhóm phần nào, báo mình trước tối nay", 0], ["Em nộp bài qua link lớp học nhé, hạn chủ nhật", 0],
    ];
    const T = [["Thẻ của bạn sắp bị khóa, xác minh qua link", 1], ["Bạn trúng thưởng điện thoại, trả phí nhận quà", 1], ["Chuyển tiền gấp vào tài khoản này, con bị tai nạn", 1], ["Làm tại nhà lương cao, nhận tiền mỗi ngày", 1], ["Công an yêu cầu bạn gửi mã OTP để điều tra", 1], ["Vay tiền nhanh, không thế chấp, bấm link", 1], ["Tối nay nhóm mình họp nhé", 0], ["Lớp học chiều nay đổi sang phòng A5", 0], ["Mẹ ăn cơm chưa, con sắp về", 0], ["Thầy gửi slide chương 4 rồi đó", 0], ["Cuối tuần nộp bài tập nhóm nhé", 0], ["Quán cũ 7 giờ nhé, mình mang tài liệu", 0]];
    const nh = L.map((x) => x[1]), tu = (s) => [...new Set(s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean))]; let M;
    const hoc = () => { M = { n: [0, 0], w: {} }; L.forEach((x, i) => { M.n[nh[i]]++; tu(x[0]).forEach((w) => ((M.w[w] = M.w[w] || [0, 0])[nh[i]]++)); }); };
    const doan = (s) => { let v = Math.log((M.n[1] + 1) / (M.n[0] + 1)); const g = []; tu(s).forEach((w) => { const c = M.w[w]; if (!c) return; const d = Math.log((c[1] + 1) / (M.n[1] + 2)) - Math.log((c[0] + 1) / (M.n[0] + 2)); v += d; g.push([w, d]); }); return { p: 1 / (1 + Math.exp(-v)), g }; };
    const thu = () => { const r = doan($("#nb-thu").value), p = r.p; $("#nb-xs").innerHTML = `<span>Lừa đảo</span><i style="width:${p * 100}%"></i><span class="num">${vn(p * 100)}%</span><span>Bình thường</span><i style="width:${(1 - p) * 100}%"></i><span class="num">${vn((1 - p) * 100)}%</span>`; const g = r.g.filter((x) => x[1] > 0.25).sort((a, b) => b[1] - a[1]).slice(0, 6); $("#nb-tu").textContent = !r.g.length ? "Máy chưa gặp từ nào trong tin này, nên chỉ đoán theo tỉ lệ chung." : g.length ? "Từ kéo về phía lừa đảo: " + g.map((x) => x[0]).join(", ") + "." : "Không từ nào kéo rõ về phía lừa đảo."; };
    const ve = () => {
      hoc(); $("#nb-ds").innerHTML = L.map((x, i) => `<div>${x[0]}<div class="row"><button class="btn ${nh[i] ? "main" : ""}" type="button" data-i="${i}">${nh[i] ? "Lừa đảo" : "Bình thường"}</button>${nh[i] !== x[1] ? '<span class="na">nhãn sai</span>' : ""}</div></div>`).join("");
      $$("#nb-ds .btn").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; nh[i] = 1 - nh[i]; ve(); $(`#nb-ds [data-i="${i}"]`).focus(); }));
      const sai = nh.filter((v, i) => v !== L[i][1]).length, kq = T.map((x) => (doan(x[0]).p >= 0.5 ? 1 : 0)), d = kq.filter((v, i) => v === T[i][1]).length, lot = T.filter((x, i) => x[1] && !kq[i]).length, oan = T.filter((x, i) => !x[1] && kq[i]).length;
      $("#nb-kq").innerHTML = `<span>Nhãn sai <b>${sai}</b>/${L.length}</span><span>Đoán đúng <b>${d}</b>/${T.length}</span><span>Lừa đảo lọt qua <b>${lot}</b></span><span>Chặn oan <b>${oan}</b></span>`;
      say($("#nb-loi"), !M.n[0] || !M.n[1] ? "Chỉ còn một loại nhãn, máy không có gì để so sánh." : !sai ? "Nhãn đúng hết. Thử gán nhầm vài nhãn rồi xem số đoán đúng." : sai >= 8 ? "Từ một nửa số nhãn bị sai, máy học ngược hẳn mà không hề báo lỗi." : `Thuật toán không đổi, chỉ ${sai} nhãn đổi, và máy ${d === T.length ? "vẫn đoán đúng hết 12 tin thử. Gán nhầm thêm nữa xem sao." : `đoán sai ${T.length - d} tin.`}`, d < T.length ? "no" : ""); thu();
    };
    $("#nb-sai").onclick = () => { shuffle(L.map((_, i) => i).filter((i) => nh[i] === L[i][1])).slice(0, 3).forEach((i) => (nh[i] = 1 - nh[i])); ve(); };
    $("#nb-dung").onclick = () => { L.forEach((x, i) => (nh[i] = x[1])); ve(); }; $("#nb-thu").oninput = thu; ve();
  });

  vong($("#g-aogiac"), "aogiac", "Mỗi lượt chơi có 3 bản tóm tắt do AI viết kèm nguồn. Bấm vào những câu sai hoặc không có trong nguồn, rồi chấm.", () => draw("aogiac", B.aogiac, 3).map(soi));

  /* ---- Ngưỡng giao việc ---- */
  part(function () {
    const r = hat(7), H = Array.from({ length: 400 }, () => { const t = r() < 0.7 ? 1 : 0, z = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); return { t, s: Math.max(0, Math.min(99.9, (t ? 64 : 38) + z * 15)) }; });
    const A = $("#hl-a"), Z = $("#hl-b"), N = 20, tong = H.filter((h) => !h.t).length;
    const ve = (e) => {
      if (+A.value > +Z.value) { if (e && e.target === A) Z.value = A.value; else A.value = Z.value; }
      const a = +A.value, b = +Z.value; $("#hl-ao").textContent = a; $("#hl-bo").textContent = b;
      const n = H.filter((h) => h.s >= a && h.s < b).length, vay = H.filter((h) => h.s >= b && !h.t).length, oan = H.filter((h) => h.s < a && h.t).length;
      $("#hl-kq").innerHTML = `<span>Người phải xem <b>${n}</b></span><span>Giờ công, 15 phút một hồ sơ <b>${vn(n / 4)}</b></span><span>Duyệt nhầm <b>${vay}</b></span><span>Từ chối oan <b>${oan}</b></span>`;
      const C = Array.from({ length: N }, () => [0, 0]); H.forEach((h) => C[Math.floor((h.s / 100) * N)][h.t]++); const mx = Math.max(...C.map((c) => c[0] + c[1]));
      const X = (v) => 10 + v * 3.8, y = (v) => (v / mx) * 130;
      $("#hl-ve").innerHTML = `<svg class="ve" viewBox="0 0 400 200" role="img" aria-label="Phân bố điểm của 400 hồ sơ"><rect x="${X(a)}" y="22" width="${(b - a) * 3.8}" height="138" fill="#fbe3cf"/>${C.map((c, i) => `<rect x="${X(i * 5) + 1}" y="${160 - y(c[1])}" width="17" height="${y(c[1])}" fill="#178a66"/><rect x="${X(i * 5) + 1}" y="${160 - y(c[1]) - y(c[0])}" width="17" height="${y(c[0])}" fill="#96306f"/>`).join("")}<path d="M${X(a)} 22V160M${X(b)} 22V160" stroke="#16233f" stroke-width="1.5"/><text x="10" y="177">0</text><text x="390" y="177" text-anchor="end">điểm 100</text><rect x="10" y="184" width="11" height="11" fill="#178a66"/><text x="26" y="194">sẽ trả đúng hạn</text><rect x="150" y="184" width="11" height="11" fill="#96306f"/><text x="166" y="194">sẽ không trả</text><text x="10" y="15">${n ? "Vùng tô cam: người xem" : "Máy quyết hết"}</text></svg>`;
      say($("#hl-s"), n === 400 ? "Người xem cả 400 hồ sơ thì không cần máy nữa." : !n ? `Máy quyết hết: không tốn giờ công, nhưng duyệt nhầm ${vay} người trong ${tong} người sẽ không trả.` : vay + oan === 0 ? "Không còn ca sai, đổi lại là giờ công. Thử thu hẹp vùng giữa xem sai bao nhiêu thì chấp nhận được." : `Người xem ${vn((n / 400) * 100)}% hồ sơ, máy còn sai ${vay + oan} ca. Duyệt nhầm thì mất vốn, từ chối oan thì mất khách và mất công bằng: bạn sợ cái nào hơn thì kéo ngưỡng phía đó.`);
    };
    A.oninput = Z.oninput = ve; ve();
  });
  sheet($("#g-vonglap"), "vonglap", () => {
    const n = rand(4, 30) * 100, p = rand(12, 18) * 5, e = pick([1, 2, 3, 4, 5]), t = pick([3, 4, 5, 6, 10, 12]), may = (n * p) / 100, ng = n - may, viec = pick(["phiếu khảo sát viết tay", "yêu cầu hoàn tiền", "bình luận bị báo xấu", "hóa đơn cần nhập liệu"]);
    return { de: `<p>Mỗi tháng có <b>${vn(n)}</b> ${viec}. AI tự xử lý <b>${p}%</b> số ca mà nó chắc chắn, và sai <b>${e}%</b> trong số đó. Phần còn lại người xem, mỗi ca <b>${t}</b> phút, coi như không sai. Trước đây người xem tất cả.</p>`,
      items: [{ id: "vl-nguoi", n: "Số ca người phải xem", v: ng, d: 0 }, { id: "vl-gio", n: "Giờ công mỗi tháng", v: (ng * t) / 60 }, { id: "vl-sai", n: "Số ca sai lọt qua mỗi tháng", v: (may * e) / 100 }, { id: "vl-bot", n: "Giờ công bớt được bao nhiêu phần trăm (ghi dạng 12,5)", v: p, pct: 1 }],
      why: `<p>Máy xử lý ${vn(may)} ca, còn ${vn(ng)} ca cho người, mất ${vn(ng)} × ${t} / 60 giờ. Ca sai: ${vn(may)} × ${e}% = ${vn((may * e) / 100, 1)}. Bớt được ${p}% giờ công. Con số ca sai mới là thứ phải mang đi hỏi: ai phát hiện, và ai sửa cho khách?</p>` };
  });
  deck($("#g-gioihan"), "gioihan", `Mỗi lượt có 9 việc. Nghĩ tới hai điều: sai thì ai chịu hại, và trong đó có thông tin của ai.`, () => shuffle([B.D1, B.D2, B.D3].flatMap((k) => draw("gioihan", B.gioihan.filter((q) => q.a === k), 3))), [B.D1, B.D2, B.D3]);
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
