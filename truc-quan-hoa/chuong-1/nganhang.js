/* Ngân hàng câu hỏi chương 1. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng; trang tự xáo khi hiện. */
(function () {
  const cau = (t, ds) => ds.map((r, i) => ({ id: `${t}-${i + 1}`, q: r[0], o: r[1], a: r[1][0], why: r[2] }));
  const CL = "Chiến lược", CC = "Câu chuyện", PC = "Phong cách", NN = "Người nghe";
  const yeuto = [
    [CL, "Trước khi vẽ, nhóm viết ra câu hỏi: quý này nên dồn hàng cho cửa hàng nào?", "Xác định câu hỏi cần trả lời là việc của chiến lược."],
    [CL, "Kiểm tra nguồn số liệu có đủ 12 tháng và cùng đơn vị hay không.", "Dữ liệu xấu thì hình đẹp cũng vô ích, nên chiến lược dữ liệu đi trước."],
    [CL, "Quyết định chỉ dùng số liệu ba năm gần nhất vì trước đó cách ghi sổ khác.", "Chọn dữ liệu nào để dùng thuộc về chiến lược."],
    [CL, "Chọn làm một báo cáo cập nhật hằng tuần, không làm một ảnh tĩnh.", "Chọn hình thức sản phẩm theo mục đích là quyết định chiến lược."],
    [CL, "Thống nhất cả báo cáo chỉ theo dõi ba chỉ số.", "Giới hạn phạm vi ngay từ đầu là chiến lược."],
    [CC, "Đặt tiêu đề \"Doanh thu giảm từ khi đóng đường\" và đánh dấu đúng tháng đó.", "Tiêu đề và mốc sự kiện dẫn người xem theo một mạch chuyện."],
    [CC, "Xếp ba biểu đồ theo thứ tự: vấn đề, nguyên nhân, đề xuất.", "Có mở đầu, diễn biến và kết luận là đang kể chuyện."],
    [CC, "Mở đầu bằng một khách hàng cụ thể rồi mới đưa ra con số chung.", "Đi từ một trường hợp tới toàn cảnh là cách dẫn chuyện."],
    [CC, "Kết thúc bài trình bày bằng câu: nếu giữ đà này, tháng 6 sẽ hết hàng.", "Câu kết nêu hệ quả làm số liệu thành thông điệp."],
    [CC, "Ghi chú ngay trên đường biểu diễn: \"bão số 4, đóng cửa 5 ngày\".", "Chú thích sự kiện cho biết vì sao số liệu đổi."],
    [PC, "Dùng một màu xám cho mọi cột, riêng cột cần chú ý tô cam.", "Chọn màu là phong cách."],
    [PC, "Tăng cỡ chữ trên trục để người ngồi cuối phòng đọc được.", "Định dạng chữ thuộc về phong cách."],
    [PC, "Đổi bảng màu đỏ và lục sang bảng màu người mù màu vẫn phân biệt được.", "Bảng màu là một phần của phong cách."],
    [PC, "Bỏ hiệu ứng 3D và đổ bóng khỏi biểu đồ.", "Lược bỏ trang trí thừa là chỉnh phong cách."],
    [PC, "Dùng cùng một màu cho cùng một cửa hàng ở mọi trang.", "Quy ước màu nhất quán thuộc phong cách."],
    [NN, "Thay \"độ lệch chuẩn\" bằng \"mức dao động quanh trung bình\" cho tiểu thương.", "Đổi thuật ngữ theo vốn hiểu biết của người xem."],
    [NN, "Hỏi trước xem giám đốc xem báo cáo trên điện thoại hay bản in.", "Tìm hiểu cách người xem dùng báo cáo."],
    [NN, "Làm riêng một bản chi tiết từng mặt hàng cho quản lý kho.", "Mỗi nhóm người xem cần mức chi tiết khác nhau."],
    [NN, "Cho sinh viên khóa dưới xem thử, chỗ nào hỏi lại thì sửa.", "Thử với người xem thật để biết họ hiểu thế nào."],
    [NN, "Đưa thêm mức trung bình ngành vì hội đồng muốn biết so với bên ngoài.", "Bổ sung đúng thông tin người xem cần."],
  ].map((r, i) => ({ id: "v1-yt-" + (i + 1), a: r[0], q: r[1], why: r[2] }));

  /* Biểu đồ có lỗi: hình do chuong1.js vẽ theo mã h */
  const T = { cat: "Trục giá trị không bắt đầu từ 0", nhieu: "Quá nhiều phần nên không so được", tong: "Các phần cộng lại không bằng 100%", noi: "Nối bằng đường các nhóm không có thứ tự", tg: "Khoảng cách thời gian trên trục không đều", roi: "Quá nhiều đường chồng lên nhau", mau: "Màu không mang ý nghĩa gì, gây rối mắt", dv: "Thiếu đơn vị và tên trục", hai: "Hai trục khác thang đo gợi ý quan hệ không có thật", bk: "Bán kính tỉ lệ với số liệu nên diện tích bị phóng đại" };
  const loi = [
    ["cat", ["nhieu", "tong", "tg"], "Chênh lệch thật chỉ vài phần trăm, nhưng cột cao gấp mấy lần vì trục bị cắt."],
    ["nhieu", ["cat", "tg", "tong"], "Mắt khó so mười mấy góc gần bằng nhau. Dùng thanh ngang xếp theo giá trị."],
    ["tong", ["nhieu", "cat", "noi"], "Biểu đồ tròn chỉ dùng khi các phần hợp thành một tổng. Câu hỏi chọn nhiều đáp án thì phải dùng thanh ngang."],
    ["noi", ["tg", "cat", "roi"], "Giữa hai cửa hàng không có gì ở giữa, nên đoạn nối không có nghĩa. Dùng cột."],
    ["tg", ["noi", "cat", "dv"], "Các mốc cách nhau 1, 5, 10 năm mà vẽ đều nhau thì độ dốc sai."],
    ["roi", ["nhieu", "dv", "tg"], "Chỉ nên nhấn một hai đường cần nói tới, các đường còn lại để xám."],
    ["mau", ["cat", "nhieu", "tong"], "Trục đã ghi tên nhóm rồi. Màu chỉ nên dùng để nhấn hoặc phân nhóm."],
    ["dv", ["cat", "mau", "noi"], "Không biết là triệu đồng hay lượt khách thì không đọc được gì."],
    ["hai", ["tg", "nhieu", "dv"], "Đổi thang của một trục là hai đường có thể cắt nhau hoặc song song tùy ý người vẽ."],
    ["bk", ["cat", "tong", "nhieu"], "Số gấp đôi mà bán kính gấp đôi thì diện tích gấp bốn."],
  ].map(([h, sai, why], i) => ({ id: "v1-loi-" + (i + 1), h, q: "Biểu đồ này sai ở chỗ nào?", o: [T[h], ...sai.map((k) => T[k])], a: T[h], why }));

  const ontap = cau("v1-ot", [
    ["Trực quan hóa dữ liệu là gì?", ["Biểu diễn dữ liệu bằng hình để hiểu nhanh hơn", "Thu thập dữ liệu từ nhiều nguồn khác nhau", "Làm sạch dữ liệu trước khi phân tích", "Lưu trữ dữ liệu dưới dạng tệp ảnh"], "Hình ảnh, biểu đồ, đồ thị đều là phương tiện của trực quan hóa."],
    ["Bốn bộ dữ liệu của Anscombe cho thấy điều gì?", ["Thống kê giống nhau nhưng hình có thể khác hẳn", "Chỉ cần trung bình và phương sai là đủ mô tả dữ liệu", "Dữ liệu ít thì không cần vẽ hình", "Hệ số tương quan càng cao càng đúng"], "Trung bình, phương sai, tương quan gần như bằng nhau, hình thì khác hẳn."],
    ["Trong một dãy doanh thu ngày, có một ngày cao gấp mười lần bình thường. Đó là gì?", ["Ngoại lệ", "Xu hướng", "Mùa vụ", "Tương quan"], "Một giá trị nằm tách hẳn khỏi phần còn lại là ngoại lệ, cần kiểm tra nguyên nhân."],
    ["Doanh thu tăng đều qua các năm, bỏ qua dao động nhỏ. Đó là gì?", ["Xu hướng", "Ngoại lệ", "Phân nhóm", "Nhiễu"], "Xu hướng là chiều thay đổi về lâu dài."],
    ["Năm nào khách cũng đông vào tháng 7. Đó là gì?", ["Mẫu lặp theo mùa", "Ngoại lệ", "Tương quan âm", "Sai số đo"], "Mẫu lặp lại sau mỗi chu kỳ cố định gọi là mùa vụ."],
    ["Bốn yếu tố chính của trực quan hóa trong bài là gì?", ["Chiến lược, câu chuyện, phong cách, người nghe", "Thu thập dữ liệu, xây mô hình, đánh giá, triển khai", "Tiêu đề, trục, lưới, chú giải", "Màu sắc, cỡ chữ, hình khối, bố cục"], "Bốn yếu tố này học ở mục 1.3."],
    ["Biểu đồ cột có trục bắt đầu từ 90 thay vì 0 gây hậu quả gì?", ["Phóng đại chênh lệch giữa các cột", "Làm các cột trông cao gần bằng nhau", "Làm mất đơn vị đo", "Đổi thứ tự các cột"], "Chiều cao cột không còn tỉ lệ với số liệu."],
    ["Loại biểu đồ nào bắt buộc trục giá trị phải bắt đầu từ 0?", ["Cột", "Đường", "Phân tán", "Hộp"], "Cột mã hóa số liệu bằng chiều dài nên phải tính từ 0. Đường mã hóa bằng vị trí và độ dốc nên được phép khác, miễn ghi rõ."],
    ["Cách dùng màu nào hợp lý nhất khi muốn nói về cửa hàng Đông Ba?", ["Tô Đông Ba màu cam, các cửa hàng khác màu xám", "Mỗi cửa hàng một màu tươi để dễ phân biệt nhau", "Tô mọi cửa hàng cùng màu cam", "Tô màu theo thứ tự cầu vồng"], "Màu nổi chỉ dành cho chỗ muốn người xem nhìn vào."],
    ["Vì sao nên tránh biểu đồ tròn 3D?", ["Phần phía trước trông to hơn thực tế", "Phần mềm thường không xuất được ảnh 3D", "Biểu đồ 3D không ghi được số", "Người xem không thích màu đậm"], "Phối cảnh làm méo diện tích từng phần."],
    ["Tiêu đề nào giúp người xem nhất?", ["Khách tháng 7 cao gấp rưỡi tháng 1", "Biểu đồ lượt khách", "Hình 3", "Số liệu lượt khách du lịch năm 2026"], "Tiêu đề nên nói thẳng điều cần thấy."],
    ["Trên một slide trình chiếu, 14 đường cùng đậm màu nên sửa thế nào?", ["Nhấn một hai đường, các đường khác để xám", "Tăng độ dày cả 14 đường cho người ngồi xa thấy", "Thêm chú giải 14 dòng", "Đổi sang biểu đồ tròn 14 phần"], "Người xem chỉ theo được vài đường một lúc."],
    ["Đối với ban giám đốc chỉ có 2 phút, nên đưa gì?", ["Một biểu đồ kèm kết luận chính", "Toàn bộ bảng số liệu gốc", "Mọi biểu đồ đã vẽ khi khám phá", "Code đã dùng để vẽ"], "Người nghe quyết định mức chi tiết."],
    ["Dữ liệu nguồn có sai sót thì biểu đồ đẹp giúp được gì?", ["Không giúp được, còn làm người ta tin nhầm", "Màu sắc và bố cục che được phần lớn sai sót", "Tự sửa được giá trị sai", "Làm sai số nhỏ đi"], "Chiến lược dữ liệu phải đi trước phần trình bày."],
    ["Số liệu tăng từ 100 lên 110 nhưng cột vẽ cao gấp đôi. Hệ số phóng đại là bao nhiêu?", ["10", "2", "1,1", "0,1"], "Hình tăng 100%, số liệu tăng 10%, thương số là 10."],
    ["Hệ số phóng đại bằng 1 nghĩa là gì?", ["Hình thể hiện đúng tỉ lệ số liệu", "Hình phóng to số liệu gấp đôi", "Số liệu không thay đổi", "Hình không có trục"], "Bằng 1 là hình và số thay đổi như nhau."],
    ["Lượng kem bán ra và số ca đuối nước cùng tăng vào mùa hè. Kết luận nào hợp lý?", ["Cả hai cùng chịu ảnh hưởng của thời tiết nóng", "Ăn kem làm tăng nguy cơ đuối nước", "Đuối nước làm người ta mua kem", "Hai đại lượng trùng nhau hoàn toàn ngẫu nhiên"], "Hai đại lượng cùng tăng có thể do một yếu tố thứ ba."],
    ["Vì sao mắt tìm ra chữ số màu cam trong khối chữ số đen gần như ngay lập tức?", ["Màu sắc được nhận ra trước khi chú ý", "Chữ số màu cam được viết to hơn", "Mắt luôn đọc lần lượt từ trái sang phải", "Khối số có ít chữ số"], "Màu, kích thước, hướng là những đặc điểm mắt nhận ra trước khi chú ý từng chữ."],
    ["Khi nào nên giữ bảng số thay vì vẽ biểu đồ?", ["Người đọc cần tra chính xác từng con số", "Người đọc cần thấy xu hướng", "Người đọc cần so nhanh nhiều nhóm với nhau", "Người đọc cần tìm ngoại lệ"], "Bảng để tra cứu, biểu đồ để thấy hình dạng của dữ liệu."],
    ["Trục thời gian ghi 2000, 2010, 2020, 2021, 2022 cách đều nhau. Người xem dễ hiểu sai điều gì?", ["Tốc độ thay đổi giữa các giai đoạn", "Tên của biểu đồ", "Đơn vị đo ghi trên trục dọc của biểu đồ", "Số lượng đường trên hình"], "Mười năm và một năm chiếm cùng bề rộng nên độ dốc không so được."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[11] = {
    title: "Chương 1: Tổng quan về trực quan hóa dữ liệu", CL, CC, PC, NN, yeuto, loi, ontap,
    acts: [{ id: "dauhieu", n: "Trò chơi 1. Biểu đồ đang nói gì?" }, { id: "yeuto", n: "Trò chơi 2. Yếu tố nào?" }, { id: "loi", n: "Trò chơi 3. Bắt lỗi biểu đồ" }, { id: "phongdai", n: "Bài tập 4. Tính hệ số phóng đại" }, { id: "sua", n: "Trò chơi 5. Sửa biểu đồ" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "dh-xh": "Trò chơi 1: nhận ra xu hướng", "dh-mv": "Trò chơi 1: nhận ra mùa vụ", "dh-tq": "Trò chơi 1: nhận ra tương quan", "dh-nl": "Trò chơi 1: nhận ra ngoại lệ", "dh-pn": "Trò chơi 1: nhận ra phân nhóm", "pd-so": "Bài tập 4: phần trăm thay đổi của số liệu", "pd-hinh": "Bài tập 4: phần trăm thay đổi của hình", "pd-hs": "Bài tập 4: hệ số phóng đại",
      "sua-truc-1": "Sửa biểu đồ: đưa trục về 0", "sua-truc-2": "Sửa biểu đồ: bảng màu", "sua-truc-3": "Sửa biểu đồ: đơn vị", "sua-tron-1": "Sửa biểu đồ: đổi tròn sang thanh ngang", "sua-tron-2": "Sửa biểu đồ: xếp giảm dần", "sua-tron-3": "Sửa biểu đồ: nhấn một nhóm", "sua-noi-1": "Sửa biểu đồ: đổi đường sang cột", "sua-noi-2": "Sửa biểu đồ: ghi số", "sua-noi-3": "Sửa biểu đồ: tiêu đề" },
  };
})();
