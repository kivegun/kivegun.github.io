(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part } = UI, { rand, pick, esc, say, chep, muc, vong } = CNS;
  const B = window.KPDL[18];
  chapter(18);

  part(function () {
    const M = [["Viết bài giới thiệu quán chè.", "Quán nào, ở đâu, ai đọc, dài bao nhiêu: AI đoán hết."], ["Viết bài giới thiệu quán chè Mệ Tý, trong hẻm gần Đại Nội, mở từ 14 giờ, món đặc trưng là chè bột lọc heo quay.", "Có bối cảnh nên hết phải bịa. Độ dài và giọng vẫn để máy đoán."], ["Viết bài giới thiệu quán chè Mệ Tý, trong hẻm gần Đại Nội, mở từ 14 giờ, món đặc trưng là chè bột lọc heo quay. Dưới 80 chữ, câu ngắn, không dùng chữ thiên đường ẩm thực, kết bằng giờ mở cửa.", "Thêm định dạng: dùng được gần như ngay."], ["Bạn là người Huế hay dẫn bạn bè đi ăn. Viết bài giới thiệu quán chè Mệ Tý, trong hẻm gần Đại Nội, mở từ 14 giờ, món đặc trưng là chè bột lọc heo quay. Dưới 80 chữ, câu ngắn, không dùng chữ thiên đường ẩm thực, kết bằng giờ mở cửa.", "Thêm vai: giọng kể thành của người quen, không phải của tờ quảng cáo."]];
    const el = $("#mm"); el.innerHTML = `<div class="opts inline">${M.map((_, i) => `<button class="btn" type="button">Mức ${i + 1}</button>`).join("")}</div><div class="ra"></div><div class="say" aria-live="polite"></div><p class="note">Quán trong ví dụ là hư cấu.</p>`;
    const go = (i) => { $$(".btn", el).forEach((b, k) => { b.classList.toggle("main", k === i); b.setAttribute("aria-pressed", k === i); }); $(".ra", el).textContent = M[i][0]; say($(".say", el), M[i][1]); };
    $$(".btn", el).forEach((b, i) => (b.onclick = () => go(i))); go(0);
  });

  /* Khung câu lệnh bốn ô */
  part(function () {
    const MAU = [["Bài đăng cho quán", "Bạn là người viết nội dung cho một quán cà phê nhỏ ở Huế.", "Quán có 24 chỗ, khách chủ yếu là sinh viên. Tuần này có món mới là cà phê muối giá 28.000 đồng, bán từ thứ hai.", "Viết một bài đăng mời khách dùng thử món mới.", "Dưới 80 chữ, giọng thân mật, kết bằng giờ mở cửa. Không dùng biểu tượng cảm xúc."], ["Tóm tắt báo cáo", "Bạn là trợ lý nghiên cứu cẩn thận.", "Tôi dán bên dưới một báo cáo 12 trang về du lịch. Người đọc bản tóm tắt là chủ nhà trọ, không quen thuật ngữ.", "Tóm tắt những con số ảnh hưởng tới việc cho thuê phòng.", "Bảng 3 cột: con số, ý nghĩa, số trang. Không có trong báo cáo thì ghi không có, đừng đoán."], ["Tập phỏng vấn", "Bạn là người tuyển dụng của một công ty bán lẻ.", "Tôi là sinh viên năm ba ngành hệ thống thông tin, ứng tuyển thực tập phân tích dữ liệu, chưa có kinh nghiệm.", "Phỏng vấn tôi, hỏi từng câu và chờ tôi trả lời rồi mới hỏi tiếp.", "Tổng cộng 5 câu. Sau câu cuối, nhận xét trong 5 dòng: 2 điểm tốt, 3 điểm cần sửa."], ["Nhờ viết code", "Bạn là người hướng dẫn Python cho người mới học.", "Quán chè bán 15.000 đồng một ly, mua từ 10 ly giảm 10%. Tôi chỉ mới biết if và for.", "Viết hàm tính tiền theo số ly.", "Một hàm tối đa 8 dòng, có ghi chú tiếng Việt, kèm 3 phép thử cho 0, 9 và 10 ly."]];
    const o = [0, 1, 2, 3].map((i) => $("#pr-" + i)), TEN = ["Vai trò", "Bối cảnh", "Việc cần làm", "Định dạng"];
    $("#pr-mau").innerHTML = MAU.map((m) => `<button class="btn" type="button">${m[0]}</button>`).join("");
    const ghep = () => { const v = o.map((x) => x.value.trim()); return v.map((t, i) => (t ? (i === 0 ? t : `${TEN[i]}: ${t}`) : "")).filter(Boolean).join("\n"); };
    const go = () => {
      const [a, b, c, d] = o.map((x) => x.value.trim()), all = [a, b, c, d].join(" ");
      const ve = [["Vai trò: nói rõ AI là ai", a.split(/\s+/).length >= 4 && /là|vai|tư cách/i.test(a)], ["Bối cảnh: có người đọc hoặc hoàn cảnh cụ thể", b.split(/\s+/).length >= 12], ["Bối cảnh: có ít nhất một dữ kiện bằng số", /\d/.test(b)], ["Việc cần làm: bắt đầu bằng một động từ rõ", /^(hãy\s+)?(viết|soạn|tóm tắt|so sánh|liệt kê|phân tích|giải thích|rút gọn|dịch|sửa|đề xuất|gợi ý|tìm|kiểm tra|lập|đặt|phỏng vấn|xếp|chấm|đánh giá|tính|chuyển|thiết kế|vẽ|tạo|nhận xét|góp ý|đọc)/i.test(c)], ["Định dạng: có độ dài hoặc số lượng", /\d|một|hai|ba|bốn|năm/i.test(d) && d.length > 5], ["Định dạng: nói điều cần tránh hoặc giọng viết", /không|đừng|tránh|giọng/i.test(d)]];
      $("#pr-kt").innerHTML = muc(ve); $("#pr-ra").textContent = ghep() || "Câu lệnh ghép sẽ hiện ở đây.";
      const lo = /(\+84|\b0)\d[\d .]{7,10}\d\b/.test(all) || /\S+@\S+\.\S+/.test(all) || /\b\d{12}\b/.test(all), k = ve.filter((x) => !x[1]).length;
      say($("#pr-s"), lo ? "Trong câu lệnh có số điện thoại, email hoặc dãy giống số căn cước. Xóa đi trước khi dán vào AI." : k ? `Còn ${k} chỗ AI sẽ phải tự đoán. Có chỗ không cần cho mọi việc, bạn quyết định.` : "Đủ bốn ô. Dán vào công cụ, xem kết quả rồi quay lại sửa đúng ô chưa ổn.", lo ? "no" : k ? "" : "ok");
    };
    $$("#pr-mau .btn").forEach((b, i) => (b.onclick = () => { o.forEach((x, k) => (x.value = MAU[i][k + 1])); go(); }));
    o.forEach((x) => (x.oninput = go)); chep($("#pr-c"), ghep); o[2].value = "Viết bài giới thiệu quán của tôi."; go();
  });
  deck($("#g-thieuo"), "thieuo", `Mỗi lượt có 8 câu lệnh, mỗi câu thiếu đúng một ô.`, () => shuffle([B.V, B.BC, B.VIEC, B.DD].flatMap((k) => draw("thieuo", B.thieuo.filter((q) => q.a === k), 2))), [B.V, B.BC, B.VIEC, B.DD]);

  /* Tờ rơi */
  const NEN = [["Trắng", "#ffffff"], ["Kem", "#fff4d6"], ["Vàng", "#ffd23f"], ["Hồng", "#f7b2c4"], ["Xanh đậm", "#16324f"], ["Đỏ", "#c1121f"]], CHU = [["Đen", "#16233f"], ["Trắng", "#ffffff"], ["Vàng", "#ffd23f"], ["Xám", "#a7b0be"], ["Đỏ", "#c1121f"], ["Xanh lá", "#3fae6a"]];
  const ND = [
    { t: "Đêm nhạc gây quỹ", d: ["19 giờ thứ bảy, sân trường. Vé 30.000 đồng, tặng hết cho quỹ học bổng. Quét mã để giữ chỗ.", "Chương trình có tám tiết mục của sinh viên. 19 giờ thứ bảy, sân trường. Vé 30.000 đồng, tặng hết cho quỹ học bổng. Quét mã để giữ chỗ, mỗi người giữ tối đa bốn vé, vé đã giữ không hoàn lại sau thứ năm.", "Âm nhạc luôn là nhịp cầu kết nối những trái tim, và đêm nhạc năm nay hứa hẹn mang đến một không gian đầy cảm xúc với tám tiết mục được các bạn sinh viên chuẩn bị công phu suốt hai tháng qua. 19 giờ thứ bảy, sân trường. Vé 30.000 đồng, tặng hết cho quỹ học bổng. Quét mã để giữ chỗ, mỗi người giữ tối đa bốn vé, vé đã giữ không hoàn lại sau thứ năm."] },
    { t: "Ngày hội đổi sách", d: ["Mang một cuốn, nhận một cuốn. 8 đến 16 giờ chủ nhật, sảnh thư viện. Không cần đăng ký.", "Mang một cuốn, nhận một cuốn. 8 đến 16 giờ chủ nhật, sảnh thư viện. Không cần đăng ký. Sách giáo trình, truyện, sách ngoại ngữ đều nhận, miễn còn đủ trang và không bị mốc. Sách thừa cuối ngày gửi tặng thư viện xã.", "Trong thời đại mà ai cũng cắm mặt vào điện thoại, chúng mình muốn mọi người cùng quay lại với những trang giấy thơm mùi mực. Mang một cuốn, nhận một cuốn. 8 đến 16 giờ chủ nhật, sảnh thư viện. Không cần đăng ký. Sách giáo trình, truyện, sách ngoại ngữ đều nhận, miễn còn đủ trang và không bị mốc. Sách thừa cuối ngày gửi tặng thư viện xã."] },
    { t: "Tập dùng AI trong hai giờ", d: ["Mang theo laptop. 14 giờ thứ sáu, phòng máy 2. Miễn phí, 40 chỗ. Quét mã để đăng ký.", "Buổi thực hành cho người chưa từng dùng AI: viết câu lệnh, kiểm nguồn, khai báo. Mang theo laptop. 14 giờ thứ sáu, phòng máy 2. Miễn phí, 40 chỗ. Quét mã để đăng ký, hết chỗ thì ghi tên vào danh sách chờ.", "Trí tuệ nhân tạo đang thay đổi cách chúng ta học tập và làm việc từng ngày, vì vậy câu lạc bộ tổ chức buổi thực hành dành cho người chưa từng dùng AI, gồm viết câu lệnh, kiểm nguồn và khai báo. Mang theo laptop. 14 giờ thứ sáu, phòng máy 2. Miễn phí, 40 chỗ. Quét mã để đăng ký, hết chỗ thì ghi tên vào danh sách chờ."] },
  ];
  const PHONG = ['"Be Vietnam Pro",sans-serif', "Georgia,serif", '"JetBrains Mono",monospace', '"Comic Sans MS",cursive'];
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const tp = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  let ma = 0;
  function toroi(el, s, hien) {
    const id = "tr" + ++ma, dem = () => (ND[s.n].t + " " + ND[s.n].d[s.l]).split(/\s+/).length;
    const sl = (k, L) => `<div><label class="f" for="${id}${k}">${{ b: "Màu nền", c: "Màu chữ", l: "Lượng chữ", f: "Số kiểu chữ" }[k]}</label><select id="${id}${k}" data-k="${k}">${L.map((x, i) => `<option value="${i}" ${s[k] === i ? "selected" : ""}>${x}</option>`).join("")}</select></div>`;
    el.innerHTML = `<div class="two"><div class="tr"><div class="tr-in"><b></b><p></p><p></p></div></div><div><div class="doi">${sl("b", NEN.map((x) => x[0]))}${sl("c", CHU.map((x) => x[0]))}${sl("l", ["Cốt lõi", "Đủ ý", "Kể hết"])}${sl("f", ["Một", "Hai", "Ba", "Bốn"])}</div>
      <label class="f" for="${id}t">Cỡ tiêu đề <output></output></label><input type="range" id="${id}t" data-k="t" min="14" max="56" value="${s.t}"><label class="f" for="${id}d">Cỡ chữ nội dung <output></output></label><input type="range" id="${id}d" data-k="d" min="9" max="30" value="${s.d}"><div class="kq"></div></div></div>`;
    const K = $(".tr-in", el);
    const kt = () => { const r = tp(NEN[s.b][1], CHU[s.c][1]), w = dem(); return [[`Tương phản ${vn(r, 1)}:1, cần từ 4,5:1`, r >= 4.5], [`Tiêu đề gấp ${vn(s.t / s.d, 1)} lần nội dung, cần từ 2 lần`, s.t >= 2 * s.d], [`Có ${w} chữ, nên từ 40 trở xuống`, w <= 40], [`Dùng ${s.f + 1} kiểu chữ, nên từ 2 trở xuống`, s.f <= 1], [`Nội dung cỡ ${s.d}, cần từ 14`, s.d >= 14], ["Không tràn ra khỏi khung", K.scrollHeight <= K.clientHeight + 2 && K.scrollWidth <= K.clientWidth + 2]]; };
    const ve = () => {
      K.style.background = NEN[s.b][1]; K.style.color = CHU[s.c][1]; const h = $("b", K), p = $$("p", K), c = ND[s.n].d[s.l].split(/(?<=\.) /), g = Math.ceil(c.length / 2);
      h.textContent = ND[s.n].t; h.style.cssText = `font-size:${s.t}px;font-family:${PHONG[s.f ? 1 : 0]}`; p[0].textContent = c.slice(0, g).join(" "); p[1].textContent = c.slice(g).join(" ");
      p.forEach((x, i) => (x.style.cssText = `font-size:${s.d}px;font-family:${PHONG[i ? (s.f >= 2 ? 2 : 0) : s.f >= 3 ? 3 : 0]}`));
      const o = $$("output", el); o[0].textContent = s.t; o[1].textContent = s.d; if (hien) $(".kq", el).innerHTML = muc(kt());
    };
    $$("[data-k]", el).forEach((x) => (x.oninput = () => { s[x.dataset.k] = +x.value; ve(); })); ve(); new ResizeObserver(() => hien && K.clientWidth && ($(".kq", el).innerHTML = muc(kt()))).observe(K);
    return kt;
  }
  part(() => toroi($("#pt"), { n: 0, b: 2, c: 3, l: 1, f: 2, t: 22, d: 16 }, true));
  vong($("#g-poster"), "poster", "Có 3 tờ rơi hỏng. Chỉnh đến khi bạn thấy ổn rồi chấm. Bảng kiểm bị giấu, bạn phải tự nhìn.", () => shuffle([0, 1, 2]).map((n) => ({ ve(k, xong) {
    let s; do s = { n, b: rand(0, 5), c: rand(0, 5), l: rand(1, 2), f: rand(1, 3), t: rand(16, 26), d: rand(10, 20) }; while (tp(NEN[s.b][1], CHU[s.c][1]) >= 4.5 || s.t >= 2 * s.d || tp(NEN[s.b][1], CHU[s.c][1]) < 1.1);
    k.innerHTML = `<div></div><div class="row"><button class="btn main" type="button">Chấm</button></div>`; const kt = toroi(k.firstChild, s, false), d0 = kt().filter((x) => x[1]).length;
    $(".btn.main", k).onclick = (e) => { const r = kt(), d = r.filter((x) => x[1]).length; e.currentTarget.parentElement.hidden = true; $$("select,input", k).forEach((x) => (x.disabled = true)); xong(Math.max(0, (d - d0) / (6 - d0)), `<p>Đạt ${d}/6 yêu cầu, lúc đầu là ${d0}.</p>${muc(r)}`, "pt-" + (n + 1)); };
  } })));

  /* Giấy phép: sinh từ quy tắc, mỗi câu vi phạm nhiều nhất một điều kiện */
  const GP = { "CC0": "", "CC BY": "B", "CC BY-SA": "BS", "CC BY-ND": "BD", "CC BY-NC": "BN", "CC BY-NC-SA": "BNS", "CC BY-NC-ND": "BND" };
  function gpcau(loai) {
    for (;;) {
      const [g, q] = pick(Object.entries(GP)), tien = rand(0, 1), sua = rand(0, 1), ghi = rand(0, 2) > 0, cung = rand(0, 1), cap = q.includes("S"), v = [];
      if (q.includes("B") && !ghi) v.push(B.KBY); if (q.includes("N") && tien) v.push(B.KNC); if (q.includes("D") && sua) v.push(B.KND); if (cap && sua && !cung) v.push(B.KSA);
      if (v.length > 1 || (v[0] || B.OK) !== loai) continue;
      const ai = tien ? pick(["Một quán cà phê in ảnh lên tờ rơi bán hàng", "Cửa hàng lưu niệm in ảnh lên bưu thiếp để bán", "Công ty du lịch dùng ảnh trong quảng cáo trả tiền"]) : pick(["Sinh viên dùng ảnh trong bài thuyết trình trên lớp rồi đăng slide lên mạng", "Câu lạc bộ dùng ảnh cho bài đăng tuyển thành viên, không thu phí", "Giảng viên đưa ảnh vào tài liệu học phát miễn phí"]);
      const x = { [B.OK]: "Không điều kiện nào bị vi phạm.", [B.KBY]: "Có chữ BY là phải ghi tác giả, nguồn, giấy phép.", [B.KNC]: "NC cấm dùng vào mục đích thương mại.", [B.KND]: "ND cho dùng nguyên bản, không cho chia sẻ bản đã sửa.", [B.KSA]: "SA đòi bản sửa phải mang cùng giấy phép." }[loai];
      return { id: "gp-" + { [B.OK]: "ok", [B.KBY]: "by", [B.KNC]: "nc", [B.KND]: "nd", [B.KSA]: "sa" }[loai], a: loai, why: x + (loai === B.OK && !ghi ? " CC0 không bắt ghi nguồn, nhưng ghi vẫn hơn." : ""),
        q: `Ảnh có giấy phép <b>${g}</b>. ${ai}, ${sua ? "đã cắt ghép và thêm chữ" : "giữ nguyên ảnh"}, ${ghi ? "có ghi tác giả, nguồn và giấy phép" : "không ghi nguồn"}${sua && cap ? (cung ? `, bản mới cũng để ${g}` : ", bản mới ghi Giữ mọi bản quyền") : ""}.` };
    }
  }
  deck($("#g-giayphep"), "giayphep", "Mỗi lượt có 10 tình huống sinh ngẫu nhiên. Đọc tên giấy phép, rồi đối chiếu từng điều kiện.", () => shuffle([B.OK, B.OK, B.OK, B.OK, B.KBY, B.KBY, B.KNC, B.KND, B.KSA, pick([B.KNC, B.KND])].map(gpcau)), [B.OK, B.KBY, B.KNC, B.KND, B.KSA]);

  part(function () {
    const V = ["gợi ý ý tưởng và dàn ý", "sửa câu chữ, chính tả", "tìm và tóm tắt tài liệu", "viết bản nháp", "tạo hình ảnh", "viết hoặc sửa code"], K = ["đối chiếu mọi số liệu với tài liệu gốc", "mở từng tài liệu tham khảo để xác nhận có thật", "không đưa dữ liệu cá nhân vào công cụ AI"];
    const ck = (L, d) => L.map((t, i) => `<label class="ck"><input type="checkbox" value="${t}" ${d.includes(i) ? "checked" : ""}>${t[0].toUpperCase() + t.slice(1)}</label>`).join("");
    $("#kh-v").innerHTML = ck(V, [0, 1]); $("#kh-k").innerHTML = ck(K, [0]); const lay = (s) => $$(s + " input:checked").map((x) => x.value), noi = (a) => a.join("; ");
    const go = () => {
      const c = $("#kh-cc").value.trim(), v = lay("#kh-v"), k = lay("#kh-k"), n = $("#kh-n").value.trim().replace(/\.$/, "");
      $("#kh-ra").textContent = !v.length ? "Bài làm không sử dụng công cụ AI." : `Khai báo sử dụng AI. Nhóm đã dùng ${c || "[tên công cụ, thời gian]"} để ${noi(v)}. ${n ? `Nhóm tự ${n.replace(/^(nhóm\s+)?(đã\s+)?tự\s+/i, "")}.` : "[Phần do nhóm tự làm.]"} ${k.length ? `Nhóm đã ${noi(k)}.`.replace("đã không đưa", "không đưa") : "[Đã kiểm chứng thế nào.]"} Nhóm chịu trách nhiệm về toàn bộ nội dung bài nộp.`;
      const t = []; if (v.length) { if (!c) t.push("tên công cụ"); if (n.length < 15) t.push("phần nhóm tự làm, viết cụ thể hơn"); if (!k.includes(K[0])) t.push("việc đối chiếu số liệu"); if (v.includes(V[2]) && !k.includes(K[1])) t.push("việc mở từng tài liệu tham khảo mà AI tìm giúp"); }
      say($("#kh-s"), t.length ? "Còn thiếu: " + t.join("; ") + "." : v.length ? "Đủ bốn phần. Chỉ khai những việc đã làm thật." : "Chỉ ghi câu này khi thật sự không dùng.", t.length ? "no" : "ok");
    };
    $("#kh").oninput = go; chep($("#kh-c"), () => $("#kh-ra").textContent); go();
  });

  sheet($("#g-docma"), "docma", () => {
    let ds, m; do { m = rand(4, 9) * 10; ds = Array.from({ length: 5 }, () => rand(2, 12) * 10); ds[rand(2, 4)] = m; } while (ds.filter((x) => x >= m).length === 5 || ds.filter((x) => x === m).length !== 1 || (ds[0] < m && ds[1] < m));
    const p = pick([5, 10, 15]), chay = (f, n) => ds.slice(0, n).reduce((s, x) => s + (f(x) ? x - p : x), 0), c = chay((x) => x >= m, 5);
    return { de: `<p>Giá tính bằng nghìn đồng. Đừng chạy code, hãy lần từng vòng trên giấy.</p><pre class="go">gia = [${ds.join(", ")}]
tong = 0
for x in gia:
    if x >= ${m}:
        tong = tong + x - ${p}
    else:
        tong = tong + x
print(tong)</pre>`,
      items: [{ id: "dm-if", n: "Bao nhiêu lần chạy vào nhánh if", v: ds.filter((x) => x >= m).length, d: 0 }, { id: "dm-hai", n: "tong bằng bao nhiêu sau vòng thứ hai", v: chay((x) => x >= m, 2), d: 0 }, { id: "dm-cuoi", n: "Số được in ra", v: c, d: 0 }, { id: "dm-doi", n: `Nếu đổi >= thành > thì in ra bao nhiêu`, v: c + p, d: 0 }],
      why: `<div class="scroll"><table class="nho"><tr><th>x</th><th>x >= ${m}</th><th>tong</th></tr>${ds.map((x, i) => `<tr><td class="num">${x}</td><td>${x >= m ? "đúng" : "sai"}</td><td class="num">${chay((y) => y >= m, i + 1)}</td></tr>`).join("")}</table></div><p>Đổi sang dấu > thì món đúng ${m} không được giảm nữa, tổng tăng ${p}.</p>` };
  });
  part(() => May.bai($("#g-suacode"), "suacode", () => draw("suacode", B.suacode, 1)[0]));
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
