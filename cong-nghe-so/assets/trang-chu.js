/* Khung đoán nhanh ở trang chủ học phần */
UI.part(function () {
  "use strict";
  const { $, $$, shuffle } = UI, el = $("#ds");
  const L = shuffle([
    ["Xóa nhầm tệp trên máy thì bản đồng bộ trên đám mây vẫn còn nguyên.", 0, "Đồng bộ chép cả thao tác xóa. Muốn chắc phải có bản sao lưu riêng.", 1],
    ["Chỉnh nhiệt độ về 0 thì AI hết bịa.", 0, "Nhiệt độ chỉ làm câu trả lời bớt ngẫu nhiên. Nó vẫn có thể sai y như cũ, lần nào cũng sai giống nhau.", 2],
    ["Gửi thư cho 150 người không quen nhau thì để địa chỉ ở ô BCC.", 1, "Để ở ô Tới là làm lộ địa chỉ của mọi người.", 3],
    ["Ảnh có giấy phép CC BY được dùng để quảng cáo bán hàng, miễn là ghi nguồn.", 1, "Chỉ khi có chữ NC mới cấm mục đích thương mại.", 4],
    ["Máy phát hiện AI nhầm 10% nghĩa là trong số bài bị gắn cờ có 10% bị oan.", 0, "Lớp ít người dùng AI thì phần oan có thể lên tới một nửa.", 5],
    ["Hai thứ luôn tăng cùng nhau thì thứ này gây ra thứ kia.", 0, "Có thể cả hai cùng do một thứ khác, như thời tiết.", 6],
  ]); let i = 0;
  const ve = () => {
    const [q, d, w, c] = L[i];
    el.innerHTML = `<p class="card-q">${q}</p><div class="opts inline"><button class="btn" type="button">Đúng</button><button class="btn" type="button">Sai</button></div><div class="say" aria-live="polite"><p>Đoán thử.</p></div><div class="row" hidden><a class="btn main" href="chuong-${c}/">Xem ở chương ${c}</a><button class="btn" type="button">Câu khác</button></div>`;
    const bs = $$(".opts .btn", el), s = $(".say", el);
    bs.forEach((b, k) => (b.onclick = () => { const ok = (k === 0) === !!d; bs.forEach((x, n) => { x.disabled = true; if ((n === 0) === !!d) x.classList.add("right"); }); if (!ok) b.classList.add("wrong"); s.className = "say " + (ok ? "ok" : "no"); s.innerHTML = `<p>${ok ? "Bạn đoán đúng." : "Chưa đúng."} ${w}</p>`; $(".row", el).hidden = false; }));
    $(".row .btn:not(.main)", el).onclick = () => { i = (i + 1) % L.length; ve(); };
  }; ve();
});
