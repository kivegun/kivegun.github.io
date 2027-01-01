/* Khung đoán nhanh ở trang chủ học phần */
UI.part(function () {
  "use strict";
  const { $, $$, shuffle } = UI, el = $("#ds");
  const L = shuffle([
    ["Mô hình bắt được 99% giao dịch đúng như nhãn thì chắc chắn bắt được gian lận.", 0, "Nếu gian lận chỉ chiếm 1%, mô hình nói \"không có gian lận\" cho mọi giao dịch cũng đúng 99%.", 2],
    ["Mô hình đoán giá ngày mai bằng giá hôm nay có thể đạt R² trên 0,95.", 1, "Giá hai ngày liền nhau rất gần nhau. R² cao chưa nói lên khả năng kiếm lời.", 2],
    ["LSTM luôn dự báo tốt hơn cách lấy số liệu cùng tháng năm trước.", 0, "Với chuỗi có mùa vụ rõ, cách đơn giản này rất khó thắng. Phải thử rồi mới biết.", 4],
    ["Lớp gộp (pooling) 2 × 2 có 4 tham số cần học.", 0, "Nó chỉ lấy số lớn nhất hoặc trung bình, không có tham số nào.", 5],
    ["Cho mô hình ngôn ngữ đọc tài liệu trước khi trả lời thì nó không bao giờ bịa nữa.", 0, "RAG làm giảm chứ không hết. Mô hình vẫn có thể đọc nhầm đoạn đúng.", 6],
    ["Mô hình ngôn ngữ viết câu trả lời bằng cách đoán từng mảnh chữ một.", 1, "Mỗi bước nó tính xác suất cho mọi token rồi bốc một token.", 6],
    ["Học máy cần lập trình viên viết sẵn từng luật nếu, thì.", 0, "Máy tự rút ra luật từ các ví dụ có sẵn.", 1],
    ["Tải giá cổ phiếu đã điều chỉnh và chưa điều chỉnh cho kết quả tính lợi suất như nhau.", 0, "Ngày chia cổ tức hoặc tách cổ phiếu, giá chưa điều chỉnh tụt xuống dù nhà đầu tư không lỗ.", 3],
  ]); let i = 0;
  const ve = () => {
    const [q, d, w, c] = L[i];
    el.innerHTML = `<p class="card-q">${q}</p><div class="opts inline"><button class="btn" type="button">Đúng</button><button class="btn" type="button">Sai</button></div><div class="say" aria-live="polite"><p>Đoán thử.</p></div><div class="row" hidden><a class="btn main" href="chuong-${c}/">Xem ở chương ${c}</a><button class="btn" type="button">Câu khác</button></div>`;
    const bs = $$(".opts .btn", el), s = $(".say", el);
    bs.forEach((b, k) => (b.onclick = () => { const ok = (k === 0) === !!d; bs.forEach((x, n) => { x.disabled = true; if ((n === 0) === !!d) x.classList.add("right"); }); if (!ok) b.classList.add("wrong"); s.className = "say " + (ok ? "ok" : "no"); s.innerHTML = `<p>${ok ? "Bạn đoán đúng." : "Chưa đúng."} ${w}</p>`; $(".row", el).hidden = false; }));
    $(".row .btn:not(.main)", el).onclick = () => { i = (i + 1) % L.length; ve(); };
  }; ve();
});
