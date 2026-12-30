(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part } = UI, { rand, pick, esc, say, chep, muc, vong } = CNS;
  const B = window.KPDL[15];
  chapter(15);

  /* Đầu trang: con số 500 và ngữ cảnh */
  part(function () {
    const M = [["Đơn vị: triệu đồng, doanh thu tháng 5 của một cửa hàng", 1], ["Tháng 4 là 600 triệu đồng", 1], ["Tháng 5 năm ngoái là 380 triệu đồng", 1], ["Chi phí tháng 5 là 530 triệu đồng", 1]];
    $("#nt").innerHTML = `<div class="lon">500</div>${M.map((m, i) => `<label class="ck"><input type="checkbox" data-i="${i}">${m[0]}</label>`).join("")}<div class="say" aria-live="polite"></div>`;
    const go = () => {
      const [dv, t4, nn, cp] = $$("#nt input").map((x) => x.checked); let t;
      if (!dv) t = t4 || nn || cp ? "Có số để so nhưng chưa biết 500 là cái gì của ai. Chọn dòng đầu tiên trước đã." : "Đây mới là dữ liệu. Chưa kết luận được gì.";
      else {
        t = "Doanh thu tháng 5 là 500 triệu đồng."; 
        if (t4) t += " So với tháng 4 giảm 16,7%, nghe đáng lo."; if (nn) t += (t4 ? " Nhưng so" : " So") + " với cùng kỳ tăng 31,6%, nên có thể chỉ là mùa vụ.";
        if (cp) t += " Cửa hàng đang lỗ 30 triệu đồng, bất kể doanh thu tăng hay giảm."; else if (t4 && nn) t += " Còn thiếu một điều nữa mới biết có nên mừng không.";
        if (t4 && nn && cp) t += " Việc cần làm: soát lại chi phí trước khi nghĩ tới quảng cáo.";
      }
      say($("#nt .say"), t);
    };
    $("#nt").onchange = go; go();
  });

  deck($("#g-cautruc"), "cautruc", `Mỗi lượt có 9 loại dữ liệu, rút ngẫu nhiên từ ${B.cautruc.length} loại.`, () => shuffle([B.CO, B.BAN, B.PHI].flatMap((k) => draw("cautruc", B.cautruc.filter((q) => q.a === k), 3))), [B.CO, B.BAN, B.PHI]);
  deck($("#g-nguon"), "nguon", `Mỗi lượt có 8 tình huống. Hỏi hai câu: ai đang giữ dữ liệu, và ai đã thu thập nó cho mục đích gì.`, () => shuffle([B.NS, B.NT, B.BS, B.BT].flatMap((k) => draw("nguon", B.nguon.filter((q) => q.a === k), 2))), [B.NS, B.NT, B.BS, B.BT]);
  sheet($("#g-docso"), "docso", () => {
    const t = rand(20, 60) * 10, s = Math.round((t * (1 + pick([-20, -15, -10, -5, 5, 10, 15, 20, 25]) / 100)) / 5) * 5, c = Math.round((s * rand(70, 108)) / 100), d = rand(12, 48) * 50, ten = pick(["Quán cà phê", "Cửa hàng quà lưu niệm", "Tiệm bánh", "Cửa hàng sách"]);
    return { de: `<p>${ten} có doanh thu tháng này <b>${vn(s)}</b> triệu đồng, tháng trước <b>${vn(t)}</b> triệu đồng. Chi phí tháng này <b>${vn(c)}</b> triệu đồng, bán được <b>${vn(d)}</b> đơn. Số giảm hoặc lỗ thì ghi dấu trừ.</p>`,
      items: [{ id: "ds-tang", n: "Doanh thu thay đổi bao nhiêu phần trăm (ghi dạng 12,5)", v: ((s - t) / t) * 100, pct: 1 }, { id: "ds-lai", n: "Lợi nhuận (triệu đồng)", v: s - c }, { id: "ds-bien", n: "Lợi nhuận chiếm bao nhiêu phần trăm doanh thu (ghi dạng 12,5)", v: ((s - c) / s) * 100, pct: 1 }, { id: "ds-don", n: "Trung bình một đơn (nghìn đồng)", v: (s * 1000) / d }],
      why: `<p>Thay đổi: (${vn(s)} − ${vn(t)}) / ${vn(t)}. Lợi nhuận: ${vn(s)} − ${vn(c)} = ${vn(s - c)}. Lấy lợi nhuận chia doanh thu ra ${vn(((s - c) / s) * 100, 2)}%. Một đơn: ${vn(s * 1000)} nghìn đồng chia ${vn(d)} đơn.</p><p>${s > t && s < c ? "Doanh thu tăng mà vẫn lỗ: nhìn một con số thì mừng, nhìn đủ thì phải sửa chi phí." : s < c ? "Cửa hàng đang lỗ." : "Cửa hàng có lãi."}</p>` };
  });

  /* 1.2 Kho tài liệu giả lập và bộ tìm kiếm theo cú pháp Google */
  const norm = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const D = [
    ["Báo cáo thương mại điện tử Việt Nam 2025", "thongke.gov.vidu", "pdf", "Quy mô bán lẻ trực tuyến, số người mua, phương thức thanh toán."],
    ["Báo cáo thương mại điện tử Việt Nam 2022", "thongke.gov.vidu", "pdf", "Bản cũ, số liệu thu thập năm 2021."],
    ["Số liệu bán lẻ trực tuyến theo quý, 2023 đến 2025", "thongke.gov.vidu", "xlsx", "Bảng số theo quý và nhóm hàng."],
    ["Mua sắm trực tuyến của sinh viên Huế: khảo sát 412 người", "truonga.edu.vidu", "pdf", "Tần suất, mức chi và lý do bỏ giỏ hàng."],
    ["10 mẹo mua sắm trực tuyến không bị hớ", "blogvui.vidu", "html", "Mẹo săn mã giảm giá ngày đôi."],
    ["Thương mại điện tử và thói quen chi tiêu của sinh viên", "truongb.edu.vidu", "pdf", "Luận văn, mẫu 260 sinh viên."],
    ["Khóa học thương mại điện tử cấp tốc, giảm 50%", "khoahoc.vidu", "html", "Đăng ký hôm nay, cam kết ra đơn."],
    ["Tuyển dụng nhân viên thương mại điện tử tại Huế", "vieclam.vidu", "html", "Lương thỏa thuận, làm giờ hành chính."],
    ["Khách du lịch đến Huế năm 2025", "dulich.gov.vidu", "pdf", "Lượt khách, ngày lưu trú, doanh thu lưu trú."],
    ["Khách quốc tế đến Huế theo tháng, 2023 đến 2025", "congdulieu.vidu", "xlsx", "Bảng số theo tháng và quốc tịch."],
    ["Tour Huế 1 ngày giá rẻ", "tourre.vidu", "html", "Đón tận khách sạn, gọi ngay. Du lịch Huế trọn gói."],
    ["Khách sạn ở Huế gần sông Hương", "datphong.vidu", "html", "So giá 120 khách sạn."],
    ["Chi tiêu của khách quốc tế tại Huế", "truonga.edu.vidu", "pdf", "Phỏng vấn 305 du khách."],
    ["Du lịch Đà Nẵng và Huế: so sánh lượng khách 2025", "dulich.gov.vidu", "pdf", "Báo cáo du lịch hai địa phương."],
    ["Thanh toán không dùng tiền mặt của sinh viên", "truonga.edu.vidu", "pdf", "Khảo sát ví điện tử và thẻ."],
    ["Ví điện tử nào hoàn tiền nhiều nhất", "blogvui.vidu", "html", "So chương trình hoàn tiền mặt tháng này."],
    ["Thanh toán không dùng tiền mặt: số liệu 2025", "nganhang.gov.vidu", "pdf", "Số giao dịch qua QR, thẻ và chuyển khoản."],
    ["Quán cà phê đẹp ở Huế", "blogvui.vidu", "html", "15 quán có góc chụp ảnh."],
    ["Thị trường cà phê rang xay Việt Nam", "truongb.edu.vidu", "pdf", "Quy mô, kênh phân phối, đối thủ."],
    ["Giá cà phê hôm nay", "tinnhanh.vidu", "html", "Cập nhật giá cà phê nhân xô."],
    ["Thói quen uống cà phê của sinh viên Huế", "truonga.edu.vidu", "pdf", "Khảo sát 180 người ở bốn trường."],
    ["Sách điện tử thương mại điện tử cho người mới", "khoahoc.vidu", "pdf", "Tài liệu quảng cáo khóa học, để lại số điện thoại để nhận."],
  ].map((d) => ({ t: d[0], s: d[1], f: d[2], b: d[3], nt: ` ${norm(d[0])} `, all: ` ${norm(d[0] + " " + d[3])} ` }));
  function tim(q) {
    const tk = (q.replace(/[“”]/g, '"').match(/-?(?:[a-z]+:)?"[^"]*"|\(|\)|[^\s()]+/gi) || []); let p = 0; const loi = [];
    const don = (w) => {
      let am = false; if (/^-./.test(w)) { am = true; w = w.slice(1); }
      const m = w.match(/^(site|filetype|ext|intitle):(.*)$/i); let f;
      if (m) { const v = m[2].replace(/"/g, ""), k = m[1].toLowerCase(); if (!v) loi.push(`Sau ${k}: phải viết liền giá trị, không có dấu cách.`); f = k === "site" ? (d) => d.s === v.toLowerCase() || d.s.endsWith("." + v.toLowerCase().replace(/^\./, "")) : k === "intitle" ? (d) => d.nt.includes(` ${norm(v)} `) : (d) => d.f === v.toLowerCase().replace(/^\./, ""); }
      else { const v = norm(w); f = (d) => !v || d.all.includes(` ${v} `); }
      return am ? (d) => !f(d) : f;
    };
    const tu = () => { const w = tk[p++]; if (w === "(") { const f = day(); if (tk[p] === ")") p++; return f; } if (w === "NOT") { const f = p < tk.length ? tu() : () => false; return (d) => !f(d); } return don(w); };
    const nhom = () => { let f = tu(); while ((tk[p] === "OR" || tk[p] === "|") && p + 1 < tk.length) { p++; const a = f, b = tu(); f = (d) => a(d) || b(d); } return f; };
    const day = () => { const L = []; while (p < tk.length && tk[p] !== ")") { if (tk[p] === "AND" || tk[p] === "OR") { p++; continue; } L.push(nhom()); } return (d) => L.every((f) => f(d)); };
    if (!tk.length) return { ds: [], loi };
    let f = day(); while (p < tk.length) { p++; const a = f, b = day(); f = (d) => a(d) && b(d); }
    if (/(^|\s)or(\s|$)/.test(q)) loi.push("OR phải viết hoa, viết thường thì máy coi là một từ bình thường.");
    if (/\s-\s/.test(q)) loi.push("Dấu trừ phải viết liền trước từ cần loại.");
    return { ds: D.filter(f), loi };
  }
  const the = (d, c) => `<li class="${c || ""}"><b>${d.t}</b><small>${d.s}, ${d.f}</small>${d.b}</li>`;
  part(function () {
    $("#tk-n").textContent = D.length;
    const go = () => { const r = tim($("#tk-q").value); $("#tk-kq").textContent = `${r.ds.length} kết quả. ${r.loi.join(" ")}`; $("#tk-ds").innerHTML = r.ds.map((d) => the(d)).join(""); };
    $("#tk-f").onsubmit = (e) => { e.preventDefault(); go(); };
    $("#tk-mau").innerHTML = ['"thương mại điện tử" -"khóa học"', '"sinh viên" site:edu.vidu', "intitle:huế filetype:pdf", '("ví điện tử" OR "không dùng tiền mặt") site:gov.vidu'].map((x) => `<button class="btn" type="button">${esc(x)}</button>`).join("");
    $$("#tk-mau .btn").forEach((b) => (b.onclick = () => { $("#tk-q").value = b.textContent; go(); })); go();
  });
  part(function () {
    const i = (...n) => n.map((k) => D[k - 1]);
    const N = [
      { id: "tk-1", q: "Tìm mọi tệp PDF của các trường đại học (tên miền edu.vidu) có nhắc tới sinh viên.", d: i(4, 6, 15, 21), g: '"sinh viên" site:edu.vidu filetype:pdf' },
      { id: "tk-2", q: "Tìm báo cáo của cơ quan nhà nước (gov.vidu) về du lịch Huế, không lấy tài liệu có Đà Nẵng.", d: i(9), g: '"du lịch" huế site:gov.vidu -"đà nẵng"' },
      { id: "tk-3", q: "Tìm tài liệu về mua sắm trực tuyến hoặc thương mại điện tử của sinh viên.", d: i(4, 6), g: '("mua sắm trực tuyến" OR "thương mại điện tử") "sinh viên"' },
      { id: "tk-4", q: "Tìm mọi bảng số liệu ở dạng Excel (đuôi xlsx).", d: i(3, 10), g: "filetype:xlsx" },
      { id: "tk-5", q: "Tìm nghiên cứu về cà phê, bỏ bài giới thiệu quán đẹp và tin giá cả.", d: i(19, 21), g: '"cà phê" site:edu.vidu' },
      { id: "tk-6", q: "Tìm tài liệu về thanh toán không dùng tiền mặt, không lấy bài so hoàn tiền.", d: i(15, 17), g: '"không dùng tiền mặt"' },
      { id: "tk-7", q: "Tìm tài liệu về thương mại điện tử, bỏ quảng cáo khóa học và tin tuyển dụng.", d: i(1, 2, 6), g: '"thương mại điện tử" -"khóa học" -"tuyển dụng"' },
    ];
    const cham = (r, d) => { const c = r.filter((x) => d.includes(x)).length; return c ? (2 * c) / (r.length + d.length) : 0; };
    vong($("#g-timkiem"), "timkiem", "Mỗi lượt chơi có 4 yêu cầu. Mỗi yêu cầu được gõ tối đa 3 câu tìm, lấy câu tốt nhất. Lấy sót hay lấy thừa đều mất điểm.", () => draw("timkiem", N, 4).map((n) => ({ ve(k, xong) {
      let lan = 0, hay = 0, cau = "";
      k.innerHTML = `<p class="card-q">${n.q}</p><form class="row cu"><input type="text" aria-label="Câu tìm kiếm" autocomplete="off" spellcheck="false" style="flex:1 1 16rem;width:auto"><button class="btn main" type="submit">Tìm</button><button class="btn" type="button" hidden>Chốt câu này</button></form><p role="status"></p><ul class="kho"></ul>`;
      const f = $("form", k), o = $("input", k), p = $("p[role]", k), chot = $("[type=button]", k);
      const het = () => { f.remove(); p.remove(); const r = tim(cau).ds; $("ul", k).innerHTML = D.filter((d) => r.includes(d) || n.d.includes(d)).map((d) => the(d, r.includes(d) && n.d.includes(d) ? "r" : "w")).join(""); xong(hay, `<p>${hay >= 0.99 ? `Lấy đúng và đủ ${n.d.length} tài liệu.` : `Câu tốt nhất của bạn đúng ${vn(hay * 100)}%. Cần lấy: ${n.d.map((d) => d.t).join("; ")}.`} Một cách viết: <code>${esc(n.g)}</code></p>`, n.id); };
      f.onsubmit = (e) => { e.preventDefault(); const v = o.value.trim(); if (!v) return; const r = tim(v), s = cham(r.ds, n.d); lan++; if (s >= hay) { hay = s; cau = v; } $("ul", k).innerHTML = r.ds.map((d) => the(d)).join(""); p.textContent = `Lần ${lan}/3: ${r.ds.length} kết quả. ${r.loi.join(" ")}`; chot.hidden = false; if (s >= 0.99 || lan === 3) het(); };
      chot.onclick = het; o.focus({ preventScroll: true });
    } })));
  });

  deck($("#g-bactang"), "bactang", `Mỗi lượt có 9 tình huống, rút từ ${B.bactang.length} tình huống.`, () => shuffle([B.T1, B.T2, B.T3].flatMap((k) => draw("bactang", B.bactang.filter((q) => q.a === k), 3))), [B.T1, B.T2, B.T3]);

  /* Đặt tên tệp */
  part(function () {
    const bo = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("");
    const d = new Date(); $("#t-ngay").value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const go = () => ($("#t-ra").textContent = [bo($("#t-mon").value), bo($("#t-loai").value), bo($("#t-nd").value), $("#t-ngay").value, "v" + String(Math.max(1, +$("#t-v").value || 1)).padStart(2, "0")].filter(Boolean).join("_"));
    ["mon", "loai", "nd", "ngay", "v"].forEach((k) => ($("#t-" + k).oninput = go)); go(); chep($("#t-c"), () => $("#t-ra").textContent);
    const kt = () => { const s = $("#t-kt").value.trim().replace(/\.[a-z0-9]{2,5}$/i, ""); $("#t-kq").innerHTML = muc([["Không dấu tiếng Việt, không ký tự lạ", /^[A-Za-z0-9 _-]*$/.test(s)], ["Không có dấu cách", !/\s/.test(s)], ["Có ngày viết theo năm-tháng-ngày", /(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])/.test(s)], ["Có số phiên bản như v03", /(^|[_-])v\d{1,2}([_-]|$)/i.test(s)], ["Không dùng chữ final, mới nhất, cuối", !/final|moi ?nhat|mới|cuối|cuoi/i.test(s)]]); };
    $("#t-kt").oninput = kt; kt();
  });

  /* Sao lưu 3-2-1 */
  part(function () {
    const C = [["may", "Tệp gốc trên laptop", 1], ["usb", "USB luôn cắm ở laptop", 0], ["o", "Ổ cứng rời, chép xong rút ra, cất ở nhà", 0], ["may2", "Thư mục đồng bộ lên đám mây", 1], ["pb", "Đám mây có giữ phiên bản cũ", 0]];
    const S = [["Ổ đĩa laptop hỏng", ["may"]], ["Mất balo có laptop và USB", ["may", "usb"]], ["Mã độc mã hóa mọi tệp", ["may", "usb", "dm"]], ["Xóa nhầm, một tuần sau mới biết", ["may", "dm"]], ["Mất tài khoản đám mây", ["may2"]]];
    $("#sl-b").innerHTML = C.map((c) => `<label class="ck"><input type="checkbox" data-k="${c[0]}" ${c[2] ? "checked" : ""}>${c[1]}</label>`).join("");
    const go = () => {
      const v = {}; $$("#sl-b input").forEach((x) => (v[x.dataset.k] = x.checked)); const pb = $('#sl-b [data-k="pb"]'); pb.disabled = !v.may2; if (!v.may2) pb.checked = v.pb = false;
      const co = ["may", "usb", "o", "may2"].filter((k) => v[k]), ban = co.length, pt = [v.may, v.usb || v.o, v.may2].filter(Boolean).length, xa = (v.o || v.may2) ? 1 : 0;
      const con = (s) => co.filter((k) => !s[1].includes(k) && !(k === "may2" && s[1].includes("dm") && !v.pb));
      const ten = { may: "laptop", usb: "USB", o: "ổ cứng ở nhà", may2: "đám mây" }, kq = S.map((s) => con(s)), mat = kq.filter((k) => !k.length).length;
      $("#sl-t").innerHTML = "<tr><th>Sự cố</th><th>Còn lấy lại được từ</th></tr>" + S.map((s, i) => `<tr><td>${s[0]}</td><td class="${kq[i].length ? "" : "na"}">${kq[i].length ? kq[i].map((k) => ten[k]).join(", ") : "mất trắng"}</td></tr>`).join("");
      $("#sl-d").innerHTML = `<span>Số bản <b>${ban}</b>/3</span><span>Loại phương tiện <b>${pt}</b>/2</span><span>Bản ở nơi khác <b>${xa}</b>/1</span>`;
      const du = ban >= 3 && pt >= 2 && xa;
      say($("#sl-s"), !ban ? "Chưa giữ bản nào." : mat ? `${mat} trong 5 sự cố làm bạn mất trắng.${v.may2 && !v.pb ? " Đám mây chỉ đồng bộ nên hỏng theo máy." : ""}${du ? " Đủ 3-2-1 trên giấy, nhưng xem lại các bản có hỏng cùng lúc không." : ""}` : du ? "Đủ 3-2-1, sự cố nào cũng còn đường lấy lại." : "Chưa sự cố nào làm mất trắng, nhưng chưa đủ 3-2-1: hai sự cố xảy ra cùng lúc là hết.", mat ? "no" : du ? "ok" : "");
    };
    $("#sl-b").onchange = go; go();
  });
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
