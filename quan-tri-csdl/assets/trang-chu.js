/* Khung mở đầu trang học phần: đoán số dòng rồi chạy thật */
UI.part(function () {
  "use strict";
  const { $, $$, shuffle } = UI, { say } = CNS, el = $("#ds");
  const L = shuffle([
    ["Bảng SV có 14 sinh viên, 2 người chưa có số điện thoại. Câu này trả về mấy dòng?", "SELECT * FROM SV WHERE SDT = NULL;", [0, 2, 14], 0, "So sánh bằng với NULL không bao giờ đúng. Phải viết SDT IS NULL.", 6],
    ["Quên ON trong phép nối. SV có 14 dòng, LOPTC có 9 dòng.", "SELECT * FROM SV CROSS JOIN LOPTC;", [], 0, "Mỗi sinh viên ghép với mọi lớp.", 6],
    ["Viết nhầm = thành NOT IN với danh sách có NULL.", "SELECT * FROM SV WHERE IDSV NOT IN ('SV01', NULL);", [], 0, "Có NULL trong danh sách thì NOT IN không chọn dòng nào.", 6],
  ]); let i = 0;
  window.TRANGCHU = L;
  const dem = async () => { const m = await SQLO.tao("ss", "QLSV"), n = (q) => +m.chay(q)[0].dong[0][0]; const sv = n("SELECT COUNT(*) FROM SV"), nu = n("SELECT COUNT(*) FROM SV WHERE SDT IS NULL"), lo = n("SELECT COUNT(*) FROM LOPTC"); m.dongVe(); return { sv, nu, lo }; };
  const ve = () => {
    const [q, s, o, , w, c] = L[i]; el.innerHTML = `<p class="card-q">${q}</p><pre class="lenh">${s}</pre><div class="opts inline">${o.map((x) => `<button class="btn" type="button">${x} dòng</button>`).join("")}</div><div class="kq"></div><div class="say" aria-live="polite">Chọn một số để chạy câu lệnh.</div><div class="row" hidden><a class="btn main" href="chuong-${c}/">Xem ở chương ${c}</a><button class="btn" type="button">Câu khác</button></div>`; SQLO.tatTo(el);
    const bs = $$(".opts .btn", el); bs.forEach((b, k) => (b.onclick = async () => { bs.forEach((x) => (x.disabled = true)); say($(".say", el), "Đang chạy."); try { const m = await SQLO.tao("ss", "QLSV"), n = m.chay(s).find((r) => r.k === "bang").dong.length; m.dongVe(); bs.forEach((x, j) => o[j] === n && x.classList.add("right")); if (o[k] !== n) b.classList.add("wrong"); say($(".say", el), `Máy trả về ${n} dòng. ${w}`, o[k] === n ? "ok" : "no"); $(".row", el).hidden = false; } catch (e) { console.error(e); bs.forEach((x) => (x.disabled = false)); say($(".say", el), "Chưa tải được máy SQL. Kiểm tra mạng rồi thử lại.", "no"); } }));
    $(".row .btn:not(.main)", el).onclick = () => { i = (i + 1) % L.length; ve(); };
  };
  dem().then(({ sv, nu, lo }) => { L.forEach((x) => { if (x[1].includes("= NULL")) { x[0] = `Bảng SV có ${sv} sinh viên, ${nu} người chưa có số điện thoại. Câu này trả về mấy dòng?`; x[2] = [0, nu, sv]; } else if (x[1].includes("CROSS")) { x[0] = `Bảng SV có ${sv} dòng, LOPTC có ${lo} dòng. Ghép không điều kiện thì được mấy dòng?`; x[2] = [sv, sv + lo, sv * lo]; } else { x[0] = `Bảng SV có ${sv} dòng. Muốn bỏ SV01, danh sách lỡ có thêm NULL. Câu này trả về mấy dòng?`; x[2] = [0, sv - 1, sv]; } }); ve(); }).catch((e) => { console.error(e); el.innerHTML = '<p class="note">Chưa tải được máy SQL.</p>'; });
});
