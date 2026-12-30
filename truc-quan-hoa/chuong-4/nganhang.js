/* Ngân hàng câu hỏi chương 4. Thêm câu mới ở CUỐI mỗi mảng. Lựa chọn đầu tiên là đáp án đúng, trang tự xáo khi hiện. */
(function () {
  const cau = (t, ds) => ds.map((r, i) => ({ id: `${t}-${i + 1}`, q: r[0], o: r[1], a: r[1][0], why: r[2] }));
  const D = "Power BI Desktop", V = "Power BI Service", M = "Power BI Mobile", G = "On-premises data gateway";
  const service = cau("v4-sv", [
    ["Dựng mô hình dữ liệu, viết DAX và thiết kế báo cáo khi đang không có mạng.", [D, V, M, G], "Desktop là phần mềm cài trên Windows, làm việc với tệp .pbix trên máy."],
    ["Trưởng phòng mở báo cáo bằng trình duyệt và để lại nhận xét.", [V, D, M, G], "Service chạy trên web tại app.powerbi.com."],
    ["Ghim biểu đồ từ ba báo cáo khác nhau lên cùng một dashboard.", [V, D, M, G], "Dashboard theo nghĩa của Power BI được tạo trên Service."],
    ["Đặt lịch tự làm mới dữ liệu lúc 6 giờ sáng mỗi ngày.", [V, D, M, G], "Lịch làm mới đặt trong phần cài đặt của mô hình ngữ nghĩa (semantic model) trên Service."],
    ["Mở Power Query Editor để làm sạch tệp Excel rồi lưu thành .pbix.", [D, V, M, G], "Power Query Editor đầy đủ nằm trong Desktop, tệp lưu ra có đuôi .pbix."],
    ["Nhận cảnh báo trên điện thoại khi doanh thu tụt dưới ngưỡng.", [M, D, G, "Power Query"], "Ứng dụng Mobile dùng để xem và nhận thông báo."],
    ["Service cần đọc cơ sở dữ liệu SQL Server đặt trong mạng nội bộ của trường.", [G, M, "Publish to web", "Power BI Report Builder"], "Gateway là cầu nối giữa dữ liệu tại chỗ và đám mây."],
    ["Gom nhiều báo cáo thành một ứng dụng để phát cho cả phòng.", [V, D, M, G], "App được đóng gói từ workspace trên Service."],
    ["Thêm thành viên vào workspace để cùng làm một bộ báo cáo.", [V, D, M, G], "Workspace là không gian làm việc chung trên Service."],
    ["Máy bạn dùng macOS và chưa cài gì, muốn xem báo cáo ngay.", [V, D, G, "Tệp .pbix"], "Desktop là ứng dụng Windows, còn Service chỉ cần trình duyệt."],
  ]);
  const ketnoi = cau("v4-kn", [
    ["Tệp Excel 20.000 dòng, mỗi tuần cập nhật một lần. Chọn chế độ nào?", ["Import", "DirectQuery", "Live connection", "Streaming"], "Microsoft khuyên mặc định dùng Import. Dữ liệu nhỏ, ít đổi thì càng hợp."],
    ["Bảng giao dịch rất lớn, đổi từng phút, không được phép sao chép ra ngoài.", ["DirectQuery", "Import", "Nhập tay (Enter data)", "Xuất CSV"], "DirectQuery để dữ liệu ở nguồn, mỗi hình gửi truy vấn về nguồn."],
    ["Báo cáo Import không thấy số liệu mới nhập sáng nay. Vì sao?", ["Mô hình chưa được làm mới (refresh)", "Tệp nguồn đang mở trên máy khác", "Thiếu quan hệ giữa các bảng", "Hết chỗ trên trang"], "Import giữ một bản sao, phải làm mới mới thấy thay đổi."],
    ["Dùng DirectQuery, mỗi lần bấm slicer lại chờ lâu. Nguyên nhân thường gặp?", ["Mỗi hình gửi truy vấn về nguồn chậm", "Mô hình phải nạp lại toàn bộ bảng", "Tệp .pbix quá lớn", "Chưa đặt tiêu đề biểu đồ"], "Tốc độ phụ thuộc vào nguồn. Bớt số hình và tối ưu nguồn trước."],
    ["Trên dung lượng dùng chung, đặt được tối đa mấy lần làm mới theo lịch mỗi ngày?", ["8", "1", "48", "Không giới hạn"], "Tài liệu Microsoft ghi 8 lần. Premium, PPU hoặc Fabric thì đến 48 lần."],
    ["Bước \"Use First Row as Headers\" nằm ở đâu?", ["Power Query Editor", "Trang báo cáo", "Dashboard trên Service", "Khung Format của biểu đồ"], "Đây là bước chuẩn bị dữ liệu nên làm trong Power Query."],
    ["Mỗi bước trong Applied Steps được ghi lại bằng ngôn ngữ nào?", ["M", "DAX", "SQL", "Python"], "Power Query dùng M, còn measure dùng DAX."],
    ["Muốn nối danh sách sinh viên từ Google Sheets vào Power BI thì chọn gì?", ["Connector Google Sheets", "Chép ảnh chụp màn hình", "Bookmark", "Theme"], "Power Query có connector Google Sheets, cần đăng nhập tài khoản Google."],
    ["Bảng BanHang có MaSP lặp nhiều lần, bảng SanPham mỗi mã một dòng. Quan hệ là gì?", ["Một (SanPham) với nhiều (BanHang)", "Một (BanHang) với nhiều (SanPham)", "Nhiều với nhiều", "Không nối được"], "Bảng danh mục ở đầu 1, bảng giao dịch ở đầu nhiều."],
    ["Cột ngày bị đọc thành chữ, trục thời gian xếp lộn xộn. Sửa ở đâu là đúng nhất?", ["Đổi kiểu dữ liệu trong Power Query", "Đổi thứ tự sắp xếp trên trục X", "Đổi tên trang báo cáo", "Thêm một slicer"], "Sửa ở gốc thì mọi biểu đồ và công thức đều hưởng."],
    ["Hai tệp tháng 1 và tháng 2 có cùng các cột. Gộp thành một bảng dài bằng lệnh nào?", ["Append Queries", "Merge Queries", "Unpivot Columns", "Group By"], "Append nối theo chiều dọc. Merge ghép thêm cột theo khóa, như phép JOIN."],
    ["Bảng có các cột T1, T2, ..., T12. Muốn thành hai cột Tháng và Giá trị thì dùng gì?", ["Unpivot Columns", "Append Queries", "Remove Duplicates", "Split Column"], "Dạng dài hợp với biểu đồ và DAX hơn dạng rộng."],
  ]);
  const ontap = cau("v4-ot", [
    ["Measure khác cột tính toán (calculated column) ở điểm nào?", ["Tính lúc hiển thị, theo bộ lọc đang có", "Lưu sẵn một giá trị cho mỗi dòng", "Chỉ dùng được với cột kiểu chữ", "Phải viết bằng ngôn ngữ M"], "Cột tính toán tính theo từng dòng khi làm mới, measure tính theo ngữ cảnh lọc của từng ô."],
    ["Ngữ cảnh lọc của một ô trong bảng đến từ đâu?", ["Hàng, cột, slicer và hình khác đang lọc ô đó", "Chỉ từ công thức DAX, không phụ thuộc vị trí ô", "Màu của biểu đồ", "Thứ tự các bước Power Query"], "Cùng một measure, mỗi ô có bộ lọc riêng nên ra số khác nhau."],
    ["CALCULATE làm gì?", ["Tính biểu thức sau khi thay đổi bộ lọc", "Cộng một cột rồi làm tròn kết quả", "Tạo bảng mới", "Làm tròn kết quả"], "Các tham số sau biểu thức là phần thay đổi bộ lọc."],
    ["Muốn tính tỉ trọng của từng nhóm hàng trên tổng, mẫu số cần gì?", ["CALCULATE với ALL để bỏ lọc nhóm hàng", "SUM doanh thu như ở tử số", "COUNTROWS của SanPham", "RELATED của NhomHang"], "SUM ở ô nào chỉ ra tổng của ô đó, chia ra luôn bằng 1."],
    ["SUMX(BanHang, BanHang[SoLuong] * RELATED(SanPham[DonGia])) tính thế nào?", ["Nhân trên từng dòng rồi cộng", "Cộng hai cột rồi nhân", "Chỉ tính dòng đầu", "Nhân số dòng với đơn giá trung bình"], "Hàm có chữ X duyệt từng dòng của bảng."],
    ["Vì sao nên dùng DIVIDE thay cho dấu chia?", ["Mẫu số bằng 0 thì trả về trống, không báo lỗi", "Kết quả luôn được đổi sang phần trăm khi hiển thị", "Tự làm tròn hai chữ số", "Tự nhân 100 thành phần trăm"], "DIVIDE có tham số thứ ba để đặt giá trị thay thế."],
    ["DISTINCTCOUNT(BanHang[MaKH]) trả lời câu hỏi nào?", ["Có bao nhiêu khách khác nhau đã mua", "Có bao nhiêu hóa đơn đã xuất", "Khách nào mua nhiều nhất", "Tổng số lượng bán"], "Một khách mua mười lần vẫn chỉ đếm một."],
    ["Trong lược đồ hình sao, bảng nào ở giữa?", ["Bảng sự kiện (fact)", "Bảng danh mục (dimension)", "Bảng thời gian", "Bảng measure"], "Các bảng danh mục nối vào bảng sự kiện theo quan hệ một nhiều."],
    ["Với quan hệ một chiều thông thường, bộ lọc chảy theo hướng nào?", ["Từ đầu một sang đầu nhiều", "Từ đầu nhiều sang đầu một", "Cả hai hướng", "Không chảy"], "Chọn một sản phẩm thì BanHang bị lọc, chọn hóa đơn thì SanPham không bị lọc."],
    ["Report và dashboard trong Power BI khác nhau ở đâu?", ["Dashboard một trang, ghim từ nhiều report", "Report chỉ có một trang, xem trên điện thoại", "Dashboard làm trong Desktop", "Hai từ là một"], "Report có thể nhiều trang, làm trong Desktop hoặc Service."],
    ["Bấm vào một cột trên biểu đồ, các hình khác đổi theo. Tính năng này gọi là gì?", ["Tương tác giữa các hình (cross-filter, cross-highlight)", "Drill through", "Bookmark", "Định dạng theo điều kiện (conditional formatting)"], "Chỉnh từng cặp hình ở Format, Edit interactions."],
    ["Trước khi nhấn Publish to web, cần nhớ điều gì?", ["Ai có liên kết cũng xem được dữ liệu", "Tệp .pbix sẽ bị xóa khỏi máy của bạn", "Chỉ bạn xem được", "Dữ liệu tự ẩn tên khách hàng"], "Không đưa dữ liệu cá nhân hay số liệu nội bộ lên bằng cách này."],
    ["TOTALYTD([Doanh thu], Lich[Ngay]) tại tháng 5 năm 2026 cho ra gì?", ["Doanh thu cộng dồn từ tháng 1 đến tháng 5", "Doanh thu trung bình mỗi tháng trong năm", "Doanh thu cả năm 2026", "Doanh thu tháng 5 năm 2025"], "YTD là year to date, tính từ đầu năm."],
    ["Để TOTALYTD chạy đúng trong Power BI, bảng lịch cần gì?", ["Cột kiểu ngày, liên tục đủ từng ngày", "Cột tháng viết bằng chữ", "Mỗi tháng một dòng, đủ 12 dòng", "Nối với bảng SanPham"], "Bảng lịch thiếu ngày làm các hàm thời gian ra sai."],
    ["Thẻ KPI, biểu đồ xu hướng và bảng chi tiết nên xếp thế nào?", ["KPI trên cùng, xu hướng ở giữa, chi tiết ở dưới", "Bảng chi tiết trên cùng, KPI ở góc dưới bên phải", "Xếp ngẫu nhiên cho cân đối", "Mỗi thứ một trang riêng"], "Người xem đi từ con số chung xuống chi tiết."],
    ["Google Data Studio so với Power BI Desktop: câu nào đúng?", ["Chạy hẳn trên trình duyệt, chia sẻ như tệp Google", "Phải cài trên Windows rồi mới chia sẻ được", "Dùng ngôn ngữ DAX", "Không nối được Google Sheets"], "Data Studio (từng mang tên Looker Studio) không cần cài và nối thẳng Google Sheets."],
    ["Hàm RELATED dùng được ở đâu?", ["Nơi đang có từng dòng, như SUMX hoặc cột tính toán", "Bất kỳ measure nào, không cần ngữ cảnh dòng", "Trong Power Query", "Chỉ trong slicer"], "RELATED cần biết đang đứng ở dòng nào để dò sang bảng danh mục."],
    ["Measure không gắn với bộ lọc nào thì hiện số gì trên thẻ số?", ["Giá trị tính trên toàn bộ dữ liệu", "Giá trị của dòng đầu tiên trong bảng", "Số 0", "Báo lỗi"], "Không có bộ lọc nghĩa là mọi dòng đều được tính."],
  ]);
  /* Đề DAX: ref là đáp án chuẩn, xem là các trường dùng để so kết quả */
  const F = { nh: "SanPham[NhomHang]", sp: "SanPham[TenSP]", ch: "CuaHang[TenCH]", kv: "CuaHang[KhuVuc]", nam: "Lich[Nam]", th: "Lich[Thang]", quy: "Lich[Quy]" };
  const dax = [
    ["Tổng chi phí.", "SUM(BanHang[ChiPhi])", [F.nh, F.ch, F.nam], "Hàm cộng một cột là SUM.", 1],
    ["Số hóa đơn. Mỗi dòng của BanHang là một hóa đơn.", "COUNTROWS(BanHang)", [F.nh, F.ch, F.nam], "Đếm số dòng của bảng.", 1],
    ["Số khách hàng khác nhau đã mua.", "DISTINCTCOUNT(BanHang[MaKH])", [F.nh, F.ch, F.nam], "Đếm giá trị khác nhau của cột MaKH.", 1],
    ["Lợi nhuận, bằng tổng doanh thu trừ tổng chi phí.", "SUM(BanHang[DoanhThu]) - SUM(BanHang[ChiPhi])", [F.nh, F.ch, F.nam], "Hai lần SUM, hoặc SUMX trên từng dòng.", 1],
    ["Tỉ suất lợi nhuận: lợi nhuận chia doanh thu, để dạng thập phân (0,38 chứ không phải 38).", "DIVIDE(SUM(BanHang[DoanhThu]) - SUM(BanHang[ChiPhi]), SUM(BanHang[DoanhThu]))", [F.nh, F.ch, F.nam], "Dùng DIVIDE(tử, mẫu). Phải cộng trước rồi mới chia.", 2],
    ["Giá trị trung bình một hóa đơn.", "AVERAGE(BanHang[DoanhThu])", [F.nh, F.ch, F.nam], "Tổng doanh thu chia số hóa đơn, hoặc AVERAGE.", 2],
    ["Doanh thu của riêng khu vực Nam sông Hương.", "CALCULATE(SUM(BanHang[DoanhThu]), CuaHang[KhuVuc] = \"Nam sông Hương\")", [F.nh, F.nam, F.th], "CALCULATE(biểu thức, CuaHang[KhuVuc] = \"...\").", 2],
    ["Số hóa đơn có doanh thu trên 500 nghìn đồng.", "COUNTROWS(FILTER(BanHang, BanHang[DoanhThu] > 500))", [F.nh, F.ch, F.nam], "Đếm số dòng của bảng đã lọc: COUNTROWS(FILTER(...)).", 2],
["Doanh thu nếu đơn giá mỗi sản phẩm tăng thêm 10 nghìn đồng mà số lượng giữ nguyên. Đơn giá nằm trong bảng SanPham.", "SUMX(BanHang, BanHang[SoLuong] * (RELATED(SanPham[DonGia]) + 10))", [F.nh, F.ch, F.nam], "SUMX duyệt từng dòng, RELATED lấy đơn giá từ SanPham.", 2],
    ["Tỉ trọng doanh thu của từng nhóm hàng trên tổng mọi nhóm hàng, dạng thập phân.", "DIVIDE(SUM(BanHang[DoanhThu]), CALCULATE(SUM(BanHang[DoanhThu]), ALL(SanPham)))", [F.nh], "Mẫu số phải bỏ bộ lọc nhóm hàng: CALCULATE(..., ALL(SanPham)).", 3],
    ["Doanh thu cộng dồn từ đầu năm, dùng cột Lich[MaThang] làm cột thời gian.", "TOTALYTD(SUM(BanHang[DoanhThu]), Lich[MaThang])", [F.nam + "×" + F.th], "TOTALYTD(biểu thức, cột thời gian).", 3],
    ["Doanh thu cùng kỳ năm trước.", "CALCULATE(SUM(BanHang[DoanhThu]), SAMEPERIODLASTYEAR(Lich[MaThang]))", [F.nam + "×" + F.th], "Đặt SAMEPERIODLASTYEAR vào phần bộ lọc của CALCULATE.", 3],
    ["Doanh thu trung bình của một cửa hàng (cộng theo từng cửa hàng rồi lấy trung bình các cửa hàng).", "AVERAGEX(CuaHang, CALCULATE(SUM(BanHang[DoanhThu])))", [F.nh, F.nam], "AVERAGEX(CuaHang, ...). Trong dấu ba chấm phải có CALCULATE hoặc gọi [Doanh thu].", 3],
    ["Thứ hạng của từng sản phẩm theo doanh thu, bán nhiều tiền nhất là 1.", "RANKX(ALL(SanPham[TenSP]), CALCULATE(SUM(BanHang[DoanhThu])))", ["!" + F.sp], "RANKX(ALL(SanPham[TenSP]), [Doanh thu]).", 3],
  ].map((r, i) => ({ id: "v4-dx-" + (i + 1), q: "DAX: " + r[0], de: r[0], ref: r[1], xem: r[2], goi: r[3], muc: r[4] }));
  window.KPDL = window.KPDL || {};
  window.KPDL[14] = {
    title: "Chương 4: Trực quan hóa dữ liệu với Power BI", service, ketnoi, dax, ontap,
    acts: [{ id: "service", n: "Trò chơi 1. Làm ở đâu?" }, { id: "ketnoi", n: "Trò chơi 2. Kết nối và làm mới dữ liệu" }, { id: "pq", n: "Bài tập 3. Làm sạch bằng Power Query" }, { id: "baocao", n: "Bài tập 4. Dựng trang báo cáo" }, { id: "dax", n: "Bài tập 5. Viết DAX" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "pq-1": "Power Query: bỏ dòng thừa, đặt tiêu đề", "pq-2": "Power Query: bỏ dòng trống", "pq-3": "Power Query: bỏ dòng tổng", "pq-4": "Power Query: chuẩn hóa tên cửa hàng", "pq-5": "Power Query: bỏ hóa đơn trùng", "pq-6": "Power Query: đúng kiểu dữ liệu", "pq-7": "Power Query: giữ đủ dữ liệu", "bc-1": "Báo cáo: thẻ tổng doanh thu", "bc-2": "Báo cáo: biểu đồ so sánh xếp giảm dần", "bc-3": "Báo cáo: xu hướng theo tháng, tách năm", "bc-4": "Báo cáo: slicer", "bc-5": "Báo cáo: đọc số sau khi lọc" },
  };
})();
