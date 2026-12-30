(function () {
  "use strict";
  const { $, $$, vn, deck, chapter, draw, shuffle, part } = UI, { esc, say } = CNS, B = window.KPDL[22];
  chapter(22); part(SQLO.tuTrang);
  const phanloai = (act, N, k, intro) => part(() => deck($("#g-" + act), act, intro, () => shuffle(N.flatMap((n) => draw(act, B[act].filter((q) => q.a === n), k))), N));

  /* Hai máy ATM */
  part(function () {
    const el = $("#atm"); let khoa = false, du, A, giu;
    const BC = ["Đọc số dư", "Kiểm tra đủ tiền, nhả 800", "Ghi số dư mới"];
    const lai = () => { du = 1000; giu = null; A = [{ b: 0, doc: null, tien: 0 }, { b: 0, doc: null, tien: 0 }]; ve(); };
    const buoc = (i) => { const a = A[i]; if (khoa && giu != null && giu !== i) return ve("Máy kia đang giữ khóa trên tài khoản 1234. Máy này phải chờ tới khi máy kia ghi xong."); if (a.b === 0) { if (khoa) giu = i; a.doc = du; a.b = 1; } else if (a.b === 1) { if (a.doc >= 800) { a.tien = 800; a.b = 2; } else { a.b = 3; a.tu = true; if (giu === i) giu = null; } } else if (a.b === 2) { du = a.doc - 800; a.b = 3; if (giu === i) giu = null; } ve(); };
    const ve = (loi) => {
      const phat = A[0].tien + A[1].tien, xong = A.every((a) => a.b === 3), mat = phat - (1000 - du);
      el.innerHTML = `<label class="ck" style="margin-top:0"><input type="checkbox"${khoa ? " checked" : ""}>Bật khóa của hệ quản trị (đọc xong giữ tài khoản tới khi ghi xong)</label><p class="lon">Số dư: ${vn(du)}</p><div class="doi">${A.map((a, i) => `<div><h3 style="margin:.2rem 0">ATM ${"AB"[i]}</h3><p style="margin:.2rem 0">Đọc được: <b>${a.doc == null ? "chưa đọc" : vn(a.doc)}</b><br>Đã nhả: <b>${vn(a.tien)}</b></p><button class="btn${a.b < 3 ? " main" : ""}" type="button"${a.b >= 3 ? " disabled" : ""}>${a.b < 3 ? BC[a.b] : a.tu ? "Từ chối, thiếu tiền" : "Xong"}</button></div>`).join("")}</div><div class="say" aria-live="polite"></div><div class="row"><button class="btn" type="button">Làm lại</button></div>`;
      const s = $(".say", el); if (loi) say(s, loi, "no"); else if (xong) say(s, mat > 0 ? `Hai máy nhả ${vn(phat)} mà số dư chỉ giảm ${vn(1000 - du)}. Ngân hàng mất ${vn(mat)}. Lần ghi sau đè lên lần ghi trước, gọi là mất cập nhật.` : `Nhả ${vn(phat)}, số dư giảm ${vn(1000 - du)}. Khớp. ${khoa ? "Người đến sau đọc số dư mới nên bị từ chối." : "Bạn cho một máy làm xong hẳn rồi máy kia mới bắt đầu. Thử cho cả hai cùng đọc trước."}`, mat > 0 ? "no" : "ok"); else say(s, "Mỗi máy có ba bước. Bạn quyết định máy nào chạy trước.");
      const bs = $$(".btn", el); bs[0].onclick = () => buoc(0); bs[1].onclick = () => buoc(1); bs[2].onclick = lai; $("input", el).onchange = (e) => { khoa = e.target.checked; lai(); };
    }; lai();
  });

  /* Khách, chủ */
  part(function () {
    const B2 = [["Máy khách soạn lệnh", "SSMS, Workbench hay trang web chỉ giữ chữ của câu lệnh, chưa biết nó đúng hay sai.", 0], ["Gửi qua mạng", "Câu lệnh đi qua cổng 1433 (SQL Server) hoặc 3306 (MySQL). Máy chủ ở cùng máy thì vẫn đi đường này, địa chỉ là localhost.", 1], ["Máy chủ kiểm tra", "Đúng cú pháp không, bảng và cột có thật không, người gửi có quyền không.", 2], ["Bộ tối ưu chọn cách chạy", "Đọc cả bảng hay dùng chỉ mục. Người viết lệnh không phải lo việc này.", 2], ["Đọc dữ liệu", "Lấy các trang từ đĩa hoặc từ bộ nhớ đệm, lọc ra các dòng cần.", 3], ["Trả kết quả về", "Máy khách nhận các dòng và vẽ thành bảng. Tắt máy khách, dữ liệu vẫn nằm ở máy chủ.", 0]], T = ["Máy khách", "Mạng", "Máy chủ", "Đĩa"]; let i = 0; const el = $("#khach-k");
    const ve = () => { const b = B2[i]; el.innerHTML = `<svg class="ve" viewBox="0 0 640 120" role="img" aria-label="Đang ở: ${T[b[2]]}">${T.map((t, k) => `${k < 3 ? `<path d="M${k * 160 + 140} 60h40" stroke="#5b6b8c" stroke-width="2"/>` : ""}<rect x="${k * 160 + 20}" y="34" width="120" height="52" rx="8" fill="${k === b[2] ? "#0b6e6e" : "#fff"}" stroke="#16233f" stroke-width="1.5"/><text x="${k * 160 + 80}" y="65" text-anchor="middle" fill="${k === b[2] ? "#fff" : "#16233f"}" font-weight="600">${t}</text>`).join("")}</svg><pre class="lenh" style="margin:.6rem 0">SELECT HoTen FROM SV WHERE IDSV = 'SV04';${i === 5 ? "\n-- HoTen: Phạm Hoài Dung" : ""}</pre><p><b>${i + 1}. ${b[0]}.</b> ${b[1]}</p><div class="row"><button class="btn main" type="button">${i < 5 ? "Bước tiếp" : "Xem lại"}</button></div>`; SQLO.tatTo(el); $(".btn", el).onclick = () => { i = (i + 1) % 6; ve(); $(".btn", el).focus({ preventScroll: true }); }; }; ve();
  });
  phanloai("vaitro", B.N1, 2, "Mỗi lượt có 8 việc trong một trường học hoặc doanh nghiệp.");
  phanloai("chucnang", B.C, 2, "Mỗi lượt có 12 tình huống. Chọn chức năng của hệ quản trị đang phục vụ tình huống đó.");
  phanloai("khoa2", B.N3, 2, "Mỗi lượt có 8 cột. Cho biết cột đó giữ vai trò gì trong bảng của nó.");
  phanloai("henao", B.N4, 3, "Mỗi lượt có 9 câu lệnh. Không cần hiểu hết, tìm dấu hiệu riêng của từng hệ.");

  /* Tìm khóa chính */
  part(function () {
    const C = ["IDSV", "HoTen", "IDLopTC", "TenLopTC", "Diem"], R = [["SV01", "Nguyễn Minh An", "L01", "CSDL-N01", 8.5], ["SV01", "Nguyễn Minh An", "L03", "QTCSDL-N01", 9], ["SV04", "Phạm Hoài Dung", "L02", "CSDL-N02", 9.2], ["SV04", "Phạm Hoài Dung", "L03", "QTCSDL-N01", 8.7], ["SV08", "Đặng Gia Huy", "L01", "CSDL-N01", 7.5], ["SV08", "Đặng Gia Huy", "L03", "QTCSDL-N01", 7.5]], el = $("#khoa-k"); const c = new Set();
    const ve = () => {
      const L = [...c].sort(), k = R.map((r) => L.map((i) => r[i]).join("|")), dup = k.map((x) => L.length && k.indexOf(x) !== k.lastIndexOf(x)), co = dup.some(Boolean), ten = L.map((i) => C[i]).join(", ");
      el.innerHTML = `<div class="scroll"><table class="nho"><tr>${C.map((x, i) => `<th><label class="ck" style="margin:0"><input type="checkbox" data-i="${i}"${c.has(i) ? " checked" : ""}>${x}</label></th>`).join("")}</tr>${R.map((r, j) => `<tr${dup[j] ? ' style="background:var(--no-bg)"' : ""}>${r.map((x, i) => `<td${c.has(i) ? ' style="font-weight:600"' : ""}>${typeof x === "number" ? vn(x, 1) : x}</td>`).join("")}</tr>`).join("")}</table></div><div class="say" aria-live="polite"></div>`;
      const s = $(".say", el), du = (a) => a.every((x) => c.has(x));
      if (!L.length) say(s, "Chọn ít nhất một cột."); else if (co) say(s, `(${ten}) bị trùng ở các dòng tô đỏ, không thể là khóa chính.`, "no"); else if (du([0, 2])) say(s, L.length === 2 ? "(IDSV, IDLopTC) không trùng, và theo quy tắc mỗi sinh viên đăng ký mỗi lớp một lần nên sau này cũng không trùng. Đây là khóa chính." : `(${ten}) không trùng nhưng thừa. Bỏ bớt cột vẫn còn duy nhất, mà khóa chính phải tối thiểu.`, L.length === 2 ? "ok" : ""); else say(s, `(${ten}) tình cờ không trùng trong 6 dòng này. ${c.has(4) ? "Nhưng điểm là giá trị thay đổi và còn trống lúc mới đăng ký, không dùng làm khóa." : "Nhưng họ tên và tên lớp có thể trùng về sau. Nên dùng mã."}`);
      $$("input", el).forEach((x) => (x.onchange = () => { const i = +x.dataset.i; if (x.checked) c.add(i); else c.delete(i); ve(); $(`input[data-i="${i}"]`, el).focus(); }));
    }; ve();
  });

  part(function () {
    const L = [["SSMS: không tìm thấy máy chủ (error 26 hoặc 40)", "Sai tên máy chủ hoặc dịch vụ chưa chạy. Mở SQL Server Configuration Manager xem dịch vụ SQL Server đã Running chưa. Bản Express thường có tên <code>localhost\\SQLEXPRESS</code>, không phải <code>localhost</code>."], ["SSMS: chứng chỉ không được tin cậy", "Thông báo có câu \"certificate chain was issued by an authority that is not trusted\". Đánh dấu Trust server certificate ở hộp kết nối. Cách này hợp với máy cá nhân dùng để học, không nên dùng cho máy chủ thật."], ["Login failed for user 'sa' (18456)", "Sai mật khẩu, hoặc máy chủ chỉ bật Windows Authentication. Đăng nhập bằng Windows Authentication, vào Properties của máy chủ, mục Security, chọn SQL Server and Windows Authentication mode, rồi khởi động lại dịch vụ."], ["Workbench: Can't connect to MySQL server on 'localhost:3306'", "Dịch vụ MySQL chưa chạy hoặc cổng bị chiếm. Mở Services của Windows, tìm dịch vụ có tên bắt đầu bằng MySQL, bấm Start."], ["Access denied for user 'root'@'localhost'", "Sai mật khẩu root đã đặt lúc cài. Bấm Clear ở mục Password của kết nối rồi nhập lại. Nếu quên hẳn, tài liệu MySQL có mục How to Reset the Root Password."]];
    $("#kn-v").innerHTML = L.map((x) => `<button class="btn" type="button">${esc(x[0])}</button>`).join(""); const bs = $$("#kn-v .btn"); bs.forEach((b, i) => (b.onclick = () => { bs.forEach((x) => x.setAttribute("aria-pressed", x === b)); say($("#kn-k"), L[i][1]); })); say($("#kn-k"), "Chọn thông báo giống với màn hình của bạn.");
  });
  part(() => deck($("#g-ontap"), "ontap", "Mười câu lấy ngẫu nhiên từ ngân hàng của chương.", () => draw("ontap", B.ontap, 10)));
})();
