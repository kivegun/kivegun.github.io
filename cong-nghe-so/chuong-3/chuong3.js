(function () {
  "use strict";
  const { $, $$, vn, deck, chapter, draw, shuffle, part } = UI, { say, chep, muc, vong, soi, xep } = CNS;
  const B = window.KPDL[17];
  chapter(17);

  /* Đầu trang: ma trận khẩn cấp và phức tạp */
  part(function () {
    const el = $("#kn"), O = [["Tin nhắn nhóm", "Nhớ quay lại sớm, đừng để trôi."], ["Gọi điện, họp nhanh", "Xong thì ghi lại điều đã chốt."], ["Email hoặc ghi vào bảng việc", "Ai rảnh lúc nào đọc lúc đó."], ["Tài liệu chung, hẹn lịch họp", "Viết ra trước, bàn sau."]];
    el.innerHTML = `<div id="kn-v"></div><label class="f" for="kn-g">Gấp tới đâu</label><input type="range" id="kn-g" min="0" max="100" value="75"><label class="f" for="kn-p">Rắc rối tới đâu</label><input type="range" id="kn-p" min="0" max="100" value="30"><div class="say" aria-live="polite"></div>`;
    const ve = () => {
      const g = +$("#kn-g").value, p = +$("#kn-p").value, i = (g >= 50 ? 0 : 2) + (p >= 50 ? 1 : 0), v = [[60, 10], [200, 10], [60, 85], [200, 85]], T = [["Tin nhắn"], ["Gọi, họp"], ["Email,", "bảng việc"], ["Tài liệu chung,", "hẹn họp"]];
      $("#kn-v").innerHTML = `<svg class="ve" viewBox="0 0 350 192" role="img" aria-label="Ma trận chọn kênh">${v.map((o, k) => `<rect x="${o[0]}" y="${o[1]}" width="136" height="71" rx="8" fill="${k === i ? "#96306f" : "#fff"}" stroke="#d3dbe8"/>${T[k].map((t, n) => `<text x="${o[0] + 68}" y="${o[1] + (T[k].length > 1 ? 32 : 40) + n * 17}" text-anchor="middle" fill="${k === i ? "#fff" : "#16233f"}">${t}</text>`).join("")}`).join("")}<text x="6" y="50">Gấp</text><text x="6" y="118">Không</text><text x="6" y="133">gấp</text><text x="128" y="178" text-anchor="middle">Đơn giản</text><text x="268" y="178" text-anchor="middle">Rắc rối</text><circle cx="${60 + p * 2.76}" cy="${156 - g * 1.46}" r="7" fill="#d9701a" stroke="#fff" stroke-width="2"/></svg>`;
      say($(".say", el), `${O[i][0]}. ${O[i][1]}`);
    };
    el.oninput = ve; ve();
  });
  deck($("#g-kenh"), "kenh", `Mỗi lượt có 8 tình huống. Nhiều kênh có thể dùng được, hãy chọn kênh hợp nhất.`, () => shuffle([B.GOI, B.TIN, B.MAIL, B.TL].flatMap((k) => draw("kenh", B.kenh.filter((q) => q.a === k), 2))), [B.GOI, B.TIN, B.MAIL, B.TL]);

  /* Xưởng viết email */
  part(function () {
    const TH = [
      { t: "Xin giảng viên gia hạn bài tập", de: "Bạn bị ốm ba ngày, muốn nộp bài tập 3 trễ hai ngày.", td: "em chào thầy", nd: "thầy ơi em bị ốm nên ko làm kịp bài, thầy cho em nộp trễ nha\nem cảm ơn", kem: 0 },
      { t: "Mời doanh nghiệp cho nhóm phỏng vấn", de: "Nhóm bốn người cần phỏng vấn 20 phút chủ một quán cà phê ở Huế cho đồ án.", td: "PHỎNG VẤN!!!", nd: "Chào quán, tụi em muốn hỏi quán vài câu, khi nào rảnh nhắn lại tụi em nha", kem: 0 },
      { t: "Nộp báo cáo của nhóm", de: "Bạn là trưởng nhóm, nộp báo cáo cuối kỳ dạng PDF.", td: "nộp bài", nd: "Em gửi thầy file đính kèm.", kem: 1 },
    ];
    const S = $("#em-th"), T = $("#em-td"), N = $("#em-nd"), K = $("#em-tep"); S.innerHTML = TH.map((x, i) => `<option value="${i}">${x.t}</option>`).join("");
    const kt = () => {
      const t = T.value.trim(), n = N.value.trim(), h = TH[+S.value], d = [
        ["Tiêu đề nói rõ việc gì, từ 20 đến 80 ký tự", t.length >= 20 && t.length <= 80],
        ["Tiêu đề cho biết ai gửi: lớp, nhóm, trường hoặc mã học phần", /lớp|nhóm|trường|đại học|\[|CNS|mã sv|mssv/i.test(t)],
        ["Có lời chào mở đầu", /^(kính (gửi|thưa|chào)|thưa|dạ|em chào|chào|xin chào)/i.test(n)],
        ["Tự giới thiệu: tên, lớp hoặc mã sinh viên", /(em|tôi|mình|chúng em|nhóm em) (là|tên)|em tên|lớp\s+\S*\d|mã (sv|sinh viên)|sinh viên (năm|lớp|trường|khoa)/i.test(n)],
        ["Nêu rõ điều muốn nhờ", /xin (phép|được|thầy|cô|anh|chị|nộp|gửi|hẹn|gia hạn|phỏng vấn)|kính mong|mong (thầy|cô|anh|chị|quý)|đề nghị|xin nộp|nhờ (thầy|cô|anh|chị)/i.test(n)],
        ["Có mốc thời gian cụ thể", /\d{1,2}\s*[\/-]\s*\d{1,2}|\d{1,2}\s*(giờ|h\d*)|ngày\s+\d|thứ (hai|ba|tư|năm|sáu|bảy|[2-7])/i.test(n)],
        ["Có lời cảm ơn và ký tên ở cuối", /(cảm ơn|trân trọng|kính thư)/i.test(n) && /\n\s*\S+(\s+\S+){1,6}[\s\S]{0,80}$/.test(n) && !/(cảm ơn|trân trọng)[^\n]*$/i.test(n)],
        ["Không viết tắt kiểu chat (ko, dc, j, vs, nha)", !!n && !/(^|[\s,.])(ko|k|dc|đc|j|vs|hok|z|nha|ạk|trc)(?=$|[\s,.!?])/i.test(n + " " + t)],
        ["Không viết hoa cả câu, không nhiều dấu chấm than", !!n && !/!{2,}/.test(n + t) && !/(\p{Lu}{4,}[\s,]+){2}/u.test(n) && !(t.length > 6 && t === t.toUpperCase())],
        [h.kem || /đính kèm|gửi kèm/i.test(n) ? "Nói có tệp thì đã đính kèm tệp" : "Không nhắc tệp nên không cần đính kèm", h.kem || /đính kèm|gửi kèm/i.test(n) ? K.checked : true],
      ];
      $("#em-kt").innerHTML = muc(d); const k = d.filter((x) => !x[1]).length; say($("#em-s"), !n ? "Bắt đầu viết, danh sách tự cập nhật." : k ? `Còn ${k} điểm.` : "Đủ các điểm cơ bản. Đọc to lên một lần rồi hãy gửi.", n && !k ? "ok" : "");
    };
    const doi = () => { $("#em-de").textContent = TH[+S.value].de; T.value = N.value = ""; K.checked = false; kt(); };
    S.onchange = doi; T.oninput = N.oninput = K.onchange = kt; $("#em-mau").onclick = () => { const h = TH[+S.value]; T.value = h.td; N.value = h.nd; kt(); }; chep($("#em-c"), () => `${T.value}\n\n${N.value}`.trim()); doi(); $("#em-mau").onclick();
  });
  vong($("#g-soiemail"), "soiemail", "Mỗi lượt chơi có 3 bức thư. Bấm vào những chỗ cần sửa rồi chấm. Chọn nhầm chỗ đúng thì bị trừ.", () => draw("soiemail", B.soiemail, 3).map(soi));

  /* Phân quyền */
  part(function () {
    const Q = ["Không có quyền", "Người xem", "Người nhận xét", "Người chỉnh sửa"];
    const P = [
      ["An, cùng viết báo cáo", 3, "An không sửa được, phải nhắn từng câu nhờ bạn chép vào.", ""],
      ["Giảng viên hướng dẫn", 2, "Thầy mở được mà không ghi góp ý vào tệp được, phải viết thư riêng.", "Thầy lỡ tay xóa một đoạn trong lúc đọc, không ai hay."],
      ["Bình, chỉ làm slide từ báo cáo", 1, "Bình không mở được báo cáo nên làm slide theo trí nhớ.", "Bình sửa số liệu cho khớp slide, báo cáo lệch với bảng gốc."],
      ["Chủ quán được phỏng vấn", 0, "", "Chủ quán đọc được số điện thoại và câu trả lời của những quán khác."],
      ["Dũng, đã rút khỏi nhóm", 0, "", "Dũng vẫn mở được tệp và gửi cho nhóm mới của mình."],
      ["Bất kỳ ai có đường liên kết", 0, "", "Đường liên kết bị dán vào nhóm lớp, người lạ đọc hết số điện thoại."],
    ], v = [3, 3, 3, 1, 3, 1];
    $("#pq-b").innerHTML = "<tr><th>Ai</th><th>Quyền</th></tr>" + P.map((p, i) => `<tr><td><label for="pq-${i}">${p[0]}</label></td><td><select id="pq-${i}">${Q.map((q, k) => `<option value="${k}" ${v[i] === k ? "selected" : ""}>${q}</option>`).join("")}</select></td></tr>`).join("");
    $("#pq-b").onchange = () => ($("#pq-kq").innerHTML = "");
    $("#pq-go").onclick = () => {
      const s = []; P.forEach((p, i) => { const q = +$("#pq-" + i).value; if (q < p[1]) s.push([p[0], p[2] || "Không làm được phần việc của mình."]); else if (q > p[1]) s.push([p[0], (p[1] === 1 && q === 2) ? "Không hại gì, nhưng thừa so với việc cần làm." : p[3]]); });
      $("#pq-kq").innerHTML = s.length ? `<div class="say no"><p>${s.length} chuyện đã xảy ra:</p><ul>${s.map((x) => `<li>${x[0]}: ${x[1]}</li>`).join("")}</ul><p>Đổi quyền rồi thử lại.</p></div>` : `<div class="say ok"><p>Tuần yên ổn. Chủ quán vẫn cần xem kết quả thì gửi một bản PDF riêng đã bỏ số điện thoại, đừng mở tệp gốc.</p></div>`;
    };
  });
  deck($("#g-quyen"), "quyen", `Mỗi lượt có 8 yêu cầu. Cho vừa đủ, không thiếu cũng không thừa.`, () => shuffle([B.XEM, B.NX, B.SUA, B.KO].flatMap((k) => draw("quyen", B.quyen.filter((q) => q.a === k), 2))), [B.XEM, B.NX, B.SUA, B.KO]);
  part(() => Kanban.mount($("#kb")));
  deck($("#g-gopy"), "gopy", `Mỗi lượt có 9 câu nhận xét. Xếp mỗi câu vào một nhóm.`, () => shuffle([B.TOT, B.CHUNG, B.NGUOI].flatMap((k) => draw("gopy", B.gopy.filter((q) => q.a === k), 3))), [B.TOT, B.CHUNG, B.NGUOI]);
  vong($("#g-thutu"), "thutu", "Mỗi lượt chơi có 3 tình huống. Dùng nút lên, xuống để xếp các bước theo thứ tự nên làm.", () => draw("thutu", B.thutu, 3).map(xep));
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
