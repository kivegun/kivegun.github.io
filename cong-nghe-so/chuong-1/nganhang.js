/* Ngân hàng câu hỏi chương 1. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng; trang tự xáo khi hiện. */
(function () {
  const { cau, loai } = CNSB;
  const CO = "Có cấu trúc", BAN = "Bán cấu trúc", PHI = "Phi cấu trúc";
  const cautruc = loai("c1-ct", [
    [CO, "Bảng tính ghi mã hàng, đơn giá, số lượng tồn kho", "Mỗi cột một kiểu, mỗi hàng một mặt hàng."],
    [CO, "Danh sách giao dịch ngân hàng xuất ra tệp Excel", "Ngày, số tiền, nội dung nằm ở các cột cố định."],
    [CO, "Bảng chấm công của 40 nhân viên trong tháng", "Hàng là người, cột là ngày."],
    [CO, "Bảng điểm học phần trong hệ thống quản lý đào tạo", "Dữ liệu nằm trong cơ sở dữ liệu quan hệ."],
    [CO, "Kết quả phiếu khảo sát chỉ gồm câu chọn đáp án, xuất ra trang tính", "Mỗi câu hỏi thành một cột có giá trị cố định."],
    [CO, "Bảng tỉ giá các đồng tiền theo ngày", "Ngày, mã tiền, tỉ giá đều có chỗ cố định."],
    [BAN, "Tệp JSON mà ứng dụng đặt hàng gửi về máy chủ", "Có nhãn cho từng trường nhưng không bắt buộc thành bảng."],
    [BAN, "Hóa đơn điện tử ở định dạng XML", "Thẻ XML đánh dấu từng phần, số dòng hàng thay đổi theo hóa đơn."],
    [BAN, "Email của khách: có người gửi, ngày, tiêu đề, còn phần thân viết tự do", "Phần đầu có nhãn, phần thân thì không."],
    [BAN, "Bài đăng kèm hashtag, giờ đăng và vị trí, lấy qua API dưới dạng JSON", "Nhãn có sẵn, còn nội dung mỗi bài một kiểu."],
    [BAN, "Mã nguồn HTML của một trang sản phẩm", "Thẻ HTML cho biết đâu là tiêu đề, đâu là giá."],
    [PHI, "Bản ghi âm cuộc gọi khiếu nại của khách", "Phải nghe hoặc chuyển thành chữ mới biết nội dung."],
    [PHI, "Ảnh chụp kệ hàng trong siêu thị", "Máy chỉ thấy điểm ảnh, không có trường nào sẵn."],
    [PHI, "Video quay phỏng vấn nhóm khách hàng", "Không có hàng, cột hay nhãn."],
    [PHI, "Đoạn văn khách viết ở ô góp ý khác", "Chữ viết tự do, mỗi người một kiểu."],
    [PHI, "Bản quét viết tay sổ bán hàng của một tiểu thương", "Tuy trên giấy có kẻ cột, tệp quét chỉ là một bức ảnh."],
  ]);
  const NS = "Nội bộ, sơ cấp", NT = "Nội bộ, thứ cấp", BS = "Bên ngoài, sơ cấp", BT = "Bên ngoài, thứ cấp";
  const nguon = loai("c1-ng", [
    [NS, "Quán bạn tự phát phiếu hỏi nhân viên của mình về ca làm", "Người trong tổ chức, tự thu thập cho câu hỏi đang cần."],
    [NS, "Bạn đứng đếm số khách vào cửa hàng của mình từng giờ trong một tuần", "Tự quan sát tại chỗ mình quản lý."],
    [NS, "Phỏng vấn các trưởng bộ phận trong công ty bạn để tìm nguyên nhân giao hàng trễ", "Thu thập mới, trong tổ chức."],
    [NT, "Sổ doanh thu ba năm trước mà kế toán của công ty đã lập", "Có sẵn trong công ty, lập ra vì mục đích kế toán."],
    [NT, "Lịch sử đơn hàng trong phần mềm bán hàng của cửa hàng bạn", "Dữ liệu ghi để bán hàng, nay bạn dùng lại để phân tích."],
    [NT, "Báo cáo nhân sự năm ngoái của phòng tổ chức công ty bạn", "Đã có người tổng hợp từ trước."],
    [BS, "Nhóm bạn tự phỏng vấn 30 du khách ở phố đi bộ cho đồ án", "Người ngoài tổ chức, tự hỏi cho đúng câu hỏi của mình."],
    [BS, "Bạn gửi biểu mẫu khảo sát tới sinh viên các trường khác", "Tự thu thập từ bên ngoài."],
    [BS, "Bạn đi khảo giá mười quán cà phê quanh trường và ghi lại", "Tự quan sát thị trường."],
    [BT, "Niên giám thống kê do Cục Thống kê công bố", "Nguồn rất đáng tin, nhưng bạn không phải người thu thập."],
    [BT, "Số liệu GDP tải từ trang của Ngân hàng Thế giới", "Tổ chức khác đã thu thập và xử lý."],
    [BT, "Báo cáo ngành bán lẻ của một công ty nghiên cứu thị trường", "Bên ngoài và đã có sẵn."],
    [BT, "Bảng số trong một bài báo khoa học bạn trích lại", "Tác giả bài báo thu thập, bạn dùng lại."],
  ]);
  const T1 = "Tầng 1: trí nhớ của AI", T2 = "Tầng 2: AI tự tra, có link", T3 = "Tầng 3: tài liệu gốc đã khoanh";
  const bactang = loai("c1-bt", [
    [T1, "Hỏi ChatGPT lúc không bật tìm kiếm: dân số Huế là bao nhiêu, và nhận được một con số", "Không có tài liệu nào được mở."],
    [T1, "AI trả lời \"theo nhiều nghiên cứu\" mà không kèm đường dẫn", "Không có gì để bấm vào kiểm tra."],
    [T1, "AI đưa tên một báo cáo cùng số trang, nhưng bạn tìm khắp nơi không thấy báo cáo đó", "Tên nguồn do mô hình viết ra, chưa phải nguồn."],
    [T1, "Bạn hỏi lại ba lần, AI vẫn khẳng định chắc chắn con số cũ", "Giọng chắc chắn không làm con số đổi tầng."],
    [T1, "Bạn chép con số từ bài của bạn cùng lớp, bạn ấy nói lấy từ AI", "Qua tay thêm một người thì gốc vẫn là trí nhớ mô hình."],
    [T2, "Perplexity trả lời kèm năm đường dẫn, bạn chưa bấm vào cái nào", "Có link để kiểm, nhưng chưa kiểm."],
    [T2, "Gemini bật tìm kiếm, dẫn tới một bài báo mạng nhắc lại số của cơ quan thống kê", "AI tự chọn trang, và trang đó cũng chỉ nhắc lại."],
    [T2, "Bản tóm tắt AI ở đầu trang kết quả Google, có biểu tượng dẫn nguồn", "Có nguồn nhưng do máy chọn và máy tóm tắt."],
    [T2, "Copilot trích số liệu từ một trang blog và gắn link", "Có link không đồng nghĩa với nguồn tốt."],
    [T2, "Trợ lý AI chạy chế độ nghiên cứu sâu, trả về báo cáo 20 trang với 60 link", "Nhiều link hơn, nhưng người kiểm vẫn phải là bạn."],
    [T3, "Bạn tải niên giám thống kê, mở đúng bảng và ghi lại số trang", "Bạn đã thấy con số trong tài liệu gốc."],
    [T3, "Bạn đưa ba tệp PDF tự chọn vào NotebookLM, rồi bấm vào trích dẫn để đọc lại đoạn gốc", "Nguồn do bạn chọn và bạn đã đối chiếu."],
    [T3, "Bạn mở tệp khảo sát của nhóm và tự tính lại tỉ lệ", "Dữ liệu gốc nằm trong tay bạn."],
    [T3, "Bạn đọc báo cáo thường niên trên trang của chính doanh nghiệp và trích trang 14", "Tài liệu gốc, chỉ được chỗ."],
    [T3, "Bạn tra văn bản luật trên cổng thông tin của Chính phủ và ghi số điều, khoản", "Văn bản gốc, trích tới điều khoản."],
  ]);
  const ontap = cau("c1-on", [
    ["Cửa hàng ghi \"Tháng 5: 500\". Muốn thành thông tin thì cần thêm gì trước tiên?", ["Đơn vị, phạm vi và một mốc để so sánh", "Một biểu đồ cột có màu nổi bật", "Thêm thật nhiều con số của các tháng khác", "Ý kiến nhận xét của khách hàng"], "Chưa có ngữ cảnh thì con số chưa trả lời câu hỏi nào."],
    ["Trong chuỗi dữ liệu, thông tin, tri thức, quyết định, hành động, câu \"cứ mưa ba ngày liền là khách giảm\" nằm ở đâu?", ["Tri thức", "Dữ liệu", "Quyết định", "Hành động"], "Đây là quy luật rút ra từ nhiều lần quan sát."],
    ["Email thuộc dạng dữ liệu nào?", ["Bán cấu trúc", "Có cấu trúc", "Phi cấu trúc", "Không phải dữ liệu"], "Người gửi, ngày, tiêu đề có nhãn; phần thân viết tự do."],
    ["Số liệu của Cục Thống kê bạn đưa vào tiểu luận là nguồn gì?", ["Thứ cấp", "Sơ cấp", "Nội bộ", "Phi cấu trúc"], "Sơ cấp hay thứ cấp xét theo người thu thập, không xét theo độ tin cậy."],
    ["Dữ liệu vị trí mà điện thoại tự ghi khi bạn di chuyển sinh ra theo cơ chế nào?", ["Thiết bị ghi lại dấu vết", "Người dùng tự khai báo", "Hệ thống kế toán ghi giao dịch", "Cơ quan thống kê thu thập"], "Bạn không nhập gì cả, thiết bị tự ghi."],
    ["Điều gì tạo ra bong bóng lọc?", ["Thuật toán ưu tiên thứ giống cái bạn từng xem", "Trình duyệt tự chặn mọi trang có quá nhiều quảng cáo", "Bạn dùng quá nhiều toán tử tìm kiếm", "Mạng chậm nên trang chỉ tải một phần"], "Bạn càng dừng lại ở một phía, phía đó càng hiện nhiều."],
    ["Câu nào đủ cụ thể để đi tìm số liệu?", ["Tỉ lệ sinh viên Huế dùng ví điện tử năm 2025", "Tình hình thanh toán số hiện nay", "Ảnh hưởng của công nghệ tới giới trẻ", "Chuyển đổi số và tương lai kinh tế"], "Có đối tượng, đại lượng, nơi chốn và thời gian."],
    ["Trên Google, <code>khách sạn huế -booking</code> trả về gì?", ["Trang về khách sạn Huế, không có chữ booking", "Trang của Booking về khách sạn ở Huế", "Trang có đúng nguyên cụm từ khách sạn huế booking", "Mọi trang có một trong ba từ trên"], "Dấu trừ viết liền trước từ cần loại."],
    ["Muốn tìm báo cáo PDF của cơ quan nhà nước, gõ thêm gì?", ["site:gov.vn filetype:pdf", "gov.vn AND pdf báo cáo", "intitle:gov.vn intitle:pdf", "\"báo cáo pdf gov.vn\""], "site giới hạn tên miền, filetype giới hạn loại tệp."],
    ["Dùng OR để làm gì?", ["Gom các cách gọi của cùng một ý", "Bắt buộc trang phải có cả hai từ", "Loại bớt trang không liên quan", "Tìm đúng nguyên văn một câu"], "OR mở rộng, dấu cách thu hẹp."],
    ["Tìm ra quá nhiều kết quả không liên quan, nên làm gì trước?", ["Thêm khái niệm hoặc dùng ngoặc kép", "Đọc lần lượt từ trang đầu đến trang cuối", "Bỏ bớt từ khóa cho câu ngắn lại", "Đổi sang trình duyệt khác"], "Thu hẹp câu tìm thay vì đọc hết."],
    ["NotebookLM giúp kiểm chứng tốt ở điểm nào?", ["Trả lời dựa trên tệp bạn đưa và chỉ ra đoạn gốc", "Tự lên mạng tìm số liệu mới nhất cho bạn", "Bảo đảm câu trả lời không bao giờ sai", "Tự viết phần tài liệu tham khảo đúng chuẩn của trường"], "Nó vẫn có thể hiểu sai, nên bấm vào trích dẫn để đọc lại."],
    ["Con số AI đưa ra có lẻ tới hai chữ số thập phân. Điều đó chứng tỏ gì?", ["Không chứng tỏ gì về độ đúng", "Số được lấy từ báo cáo chính thức", "Mẫu khảo sát rất lớn", "Sai số nhỏ hơn 0,01"], "Mô hình viết ra số lẻ dễ như viết số tròn."],
    ["Bấm vào link AI đưa thì trang báo lỗi không tồn tại. Xử lý thế nào?", ["Coi như chưa có nguồn, tìm tài liệu gốc", "Vẫn trích dẫn, vì tên của báo cáo nghe hợp lý", "Ghi nguồn là tên công cụ AI đã dùng", "Hỏi lại AI cho đến khi có link khác"], "Không mở được nguồn thì con số vẫn ở tầng 1."],
    ["Tên tệp nào tự xếp đúng thứ tự thời gian?", ["CNS_BaoCao_KhaoSat_2026-03-05_v02", "CNS_BaoCao_KhaoSat_05-03-2026_v02", "CNS_BaoCao_KhaoSat_ThangBa_v02", "CNS_BaoCao_KhaoSat_moinhat_v02"], "Năm, tháng, ngày viết theo thứ tự đó thì xếp theo chữ cũng là xếp theo ngày."],
    ["Bạn cần sửa một tệp số liệu vừa tải về. Làm thế nào?", ["Giữ bản gốc, sửa trên bản chép ở 02_Dang_lam", "Sửa thẳng rồi lưu đè cho khỏi trùng", "Sửa thẳng vào tệp và cố nhớ lại những chỗ đã đổi", "Xóa bản gốc sau khi sửa xong"], "Còn bản gốc thì sai ở đâu cũng quay lại được."],
    ["Siêu dữ liệu của một bức ảnh gồm những gì?", ["Ngày chụp, loại máy, có khi cả vị trí", "Màu sắc và bố cục của ảnh", "Tên người xuất hiện trong ảnh", "Số lượt thích khi đăng lên mạng"], "Đó là dữ liệu mô tả tệp, không phải nội dung ảnh."],
    ["Xóa nhầm thư mục trên máy đang bật đồng bộ. Điều gì xảy ra?", ["Bản trên đám mây cũng bị xóa theo", "Bản trên đám mây giữ nguyên mãi mãi", "Máy tự hỏi và khôi phục sau một ngày", "Chỉ tệp lớn mới bị xóa theo"], "Đồng bộ chép cả thao tác xóa. Thùng rác và lịch sử phiên bản chỉ giữ trong thời hạn nhất định."],
    ["Ba bản sao đều nằm trong ba thư mục trên cùng một laptop. Thiếu điều gì?", ["Thiếu phương tiện khác và nơi cất khác", "Chỉ thiếu thêm một thư mục thứ tư trên máy đó", "Đã đủ vì có ba bản", "Thiếu mật khẩu cho từng thư mục"], "Laptop hỏng là mất cả ba."],
    ["Vì sao nên rút ổ cứng rời ra sau khi sao lưu?", ["Mã độc trên máy không mã hóa được ổ đã rút", "Ổ cứng chạy nhanh hơn khi để nguội", "Tệp trong ổ sẽ tự nén lại", "Máy tính chỉ nhận lại đủ dung lượng sau khi rút ổ"], "Ổ cắm thường trực sẽ bị mã hóa cùng với máy."],
    ["Bài viết trên mạng nói \"70% sinh viên thích học trực tuyến\". Câu nào nên hỏi trước?", ["Khảo sát ai, bao nhiêu người, hỏi thế nào", "Bài viết có bao nhiêu lượt chia sẻ", "Tác giả có nhiều người theo dõi không", "Con số có khớp với ý mình không"], "Không biết mẫu thì tỉ lệ chưa có nghĩa."],
    ["Đặt cụm từ trong ngoặc kép khi tìm kiếm có tác dụng gì?", ["Buộc các từ đứng liền nhau đúng thứ tự", "Tìm các từ gần nghĩa với cụm đó", "Loại cụm từ đó khỏi kết quả", "Ưu tiên trang đăng gần đây"], "Dùng cho tên riêng và thuật ngữ nhiều chữ."],
    ["Doanh thu tăng từ 400 lên 500 triệu, chi phí tăng từ 300 lên 420 triệu. Lợi nhuận thế nào?", ["Giảm 20 triệu", "Tăng 100 triệu", "Tăng 20 triệu", "Không đổi"], "Trước 100, nay 80. Doanh thu tăng mà lãi giảm."],
    ["Khi nào nên dừng duyệt để chuyển sang tìm kiếm?", ["Khi đã viết ra được câu hỏi cụ thể", "Khi đã đọc hết trang chủ một tờ báo", "Khi mạng xã hội lặp lại bài cũ", "Khi đã lưu đủ năm mươi bài viết"], "Duyệt để có câu hỏi, tìm kiếm để có câu trả lời."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[15] = {
    title: "Chương 1: Khai thác dữ liệu và thông tin", CO, BAN, PHI, NS, NT, BS, BT, T1, T2, T3, cautruc, nguon, bactang, ontap,
    acts: [{ id: "cautruc", n: "Trò chơi 1. Dữ liệu dạng nào?" }, { id: "nguon", n: "Trò chơi 2. Nguồn nào, sơ cấp hay thứ cấp?" }, { id: "docso", n: "Bài tập 3. Từ dữ liệu ra thông tin" }, { id: "timkiem", n: "Trò chơi 4. Săn tài liệu" }, { id: "bactang", n: "Trò chơi 5. Con số này ở tầng mấy?" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "ds-tang": "Bài tập 3: phần trăm thay đổi", "ds-lai": "Bài tập 3: lợi nhuận", "ds-bien": "Bài tập 3: biên lợi nhuận", "ds-don": "Bài tập 3: giá trị trung bình một đơn",
      "tk-1": "Săn tài liệu: PDF của trường đại học về sinh viên", "tk-2": "Săn tài liệu: du lịch Huế của cơ quan nhà nước", "tk-3": "Săn tài liệu: dùng OR gom hai cách gọi", "tk-4": "Săn tài liệu: tệp Excel", "tk-5": "Săn tài liệu: nghiên cứu về cà phê", "tk-6": "Săn tài liệu: không dùng tiền mặt", "tk-7": "Săn tài liệu: loại quảng cáo khóa học" },
  };
})();
