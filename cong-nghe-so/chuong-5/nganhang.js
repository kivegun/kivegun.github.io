/* Ngân hàng câu hỏi chương 5. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng; trang tự xáo khi hiện. */
(function () {
  const { cau, loai } = CNSB;
  const SO = "Sợ hãi, khẩn cấp", THAM = "Tham, tò mò", UY = "Uy quyền", TRAC = "Lòng trắc ẩn", BT = "Tin bình thường";
  const hopthu = loai("c5-ht", [
    [SO, "Tài khoản của bạn đăng nhập từ nơi lạ. Bấm vào đây trong 10 phút, nếu không sẽ bị xóa vĩnh viễn.", "Đếm giờ để bạn không kịp kiểm tra."],
    [SO, "Điện nhà bạn sẽ bị cắt lúc 17 giờ hôm nay do nợ cước. Thanh toán ngay qua đường dẫn.", "Hạn gấp kèm hậu quả. Tự mở ứng dụng điện lực để xem."],
    [SO, "Máy của bạn đang nhiễm 13 virus! Tải công cụ quét ngay kẻo mất hết ảnh.", "Dọa mất dữ liệu để bạn tự cài mã độc."],
    [THAM, "Chúc mừng! Số của bạn trúng một điện thoại mới. Chỉ cần trả 99 nghìn phí vận chuyển.", "Được món lớn, trả món nhỏ."],
    [THAM, "Xem ngay ai đã vào trang cá nhân của bạn tối qua. Đăng nhập để mở danh sách.", "Khơi tò mò để lấy mật khẩu."],
    [THAM, "Việc nhẹ: bấm thích 20 video, nhận 500 nghìn mỗi ngày. Nạp trước 200 nghìn để mở nhiệm vụ.", "Lương cao vô lý, rồi bắt nạp tiền."],
    [THAM, "Bảng lương tháng này của cả phòng.xlsx.exe", "Đánh vào tò mò. Đuôi thật là .exe, một chương trình."],
    [UY, "Tôi là cán bộ điều tra. Số của bạn liên quan một vụ rửa tiền. Bật cuộc gọi hình và chuyển tiền vào tài khoản tạm giữ để xác minh.", "Công an không làm việc và thu tiền qua điện thoại."],
    [UY, "Anh giám đốc đây, anh đang họp không nghe máy được. Em mua giúp anh 5 thẻ cào rồi gửi mã.", "Giả cấp trên, chặn sẵn đường bạn gọi lại."],
    [UY, "Phòng Đào tạo thông báo: sinh viên gửi mật khẩu cổng thông tin về email này để cập nhật hệ thống.", "Không phòng nào cần mật khẩu của bạn."],
    [TRAC, "Bé An 3 tuổi cần mổ tim trong đêm nay, gia đình không còn cách nào. Xin mọi người giúp vào số tài khoản cá nhân này.", "Lay động lòng thương. Hỏi bệnh viện hoặc quỹ chính thức."],
    [TRAC, "Mẹ ơi con bị tai nạn, điện thoại hỏng, con nhắn bằng máy của cô y tá. Mẹ chuyển viện phí giúp con.", "Dùng tình thân. Gọi số cũ của con hoặc bạn cùng phòng."],
    [TRAC, "Mình kẹt ở sân bay, mất hết ví. Cho mình mượn 3 triệu, mai mình trả. (từ tài khoản một người bạn)", "Tài khoản bạn có thể đã bị chiếm. Gọi điện hỏi."],
    [BT, "Thư viện: cuốn Kinh tế vi mô bạn mượn sẽ đến hạn trả ngày 20/5. Gia hạn tại quầy hoặc trên trang thư viện.", "Không đường dẫn lạ, không xin thông tin, không giục."],
    [BT, "Đơn hàng 5521 đã giao cho người nhận lúc 10 giờ 12. Cảm ơn bạn đã mua hàng.", "Chỉ thông báo, không đòi làm gì."],
    [BT, "Lớp mình học bù thứ bảy tuần này tại phòng B3. Lịch đã cập nhật trên cổng thông tin.", "Có thể tự mở cổng thông tin kiểm tra."],
    [BT, "Mã đăng nhập của bạn là 481920. Không chia sẻ mã này với ai. (bạn vừa bấm đăng nhập)", "Mã do chính bạn yêu cầu, và tin dặn đừng đưa ai."],
  ]);
  const CB = "Dữ liệu cá nhân cơ bản", NC = "Dữ liệu cá nhân nhạy cảm", KO = "Không phải dữ liệu cá nhân";
  const nhaycam = loai("c5-nc", [
    [CB, "Họ tên và ngày sinh trên thẻ sinh viên", "Thuộc danh mục cơ bản."], [CB, "Số điện thoại của khách để giao hàng", "Cơ bản, nhưng vẫn không được chia sẻ tùy tiện."], [CB, "Địa chỉ nhà ghi trên phiếu giao hàng", "Nơi ở thuộc nhóm cơ bản."], [CB, "Ảnh chân dung nộp kèm hồ sơ thực tập", "Hình ảnh cá nhân thuộc nhóm cơ bản."], [CB, "Biển số xe của một người", "Gắn với chủ xe."], [CB, "Tình trạng hôn nhân ghi trong sơ yếu lý lịch", "Danh mục cơ bản của Nghị định 356."],
    [NC, "Kết quả khám sức khỏe đầu khóa", "Tình trạng sức khỏe."], [NC, "Mẫu vân tay dùng để chấm công", "Sinh trắc học: lộ rồi không đổi được."], [NC, "Lịch sử giao dịch tài khoản ngân hàng", "Thông tin tài khoản và giao dịch."], [NC, "Tôn giáo ghi trong phiếu khảo sát", "Quan điểm tôn giáo."], [NC, "Vị trí theo thời gian thực từ định vị điện thoại", "Biết bạn ở đâu lúc nào."], [NC, "Ảnh chụp thẻ căn cước", "Đủ để người khác mạo danh."],
    [KO, "Doanh thu trung bình của 500 cửa hàng trong tỉnh", "Số tổng hợp, không chỉ ra ai."], [KO, "Nhiệt độ trung bình ở Huế tháng 6", "Không nói về một người nào."], [KO, "Tỉ lệ 62% trong 400 người trả lời thích trà sen", "Đã gộp nhiều người."], [KO, "Giá niêm yết của một ly cà phê", "Thông tin về hàng hóa."], [KO, "Số xe đi qua cầu mỗi giờ, đếm không ghi biển số", "Chỉ đếm số lượng."],
  ]);
  const DUOC = "Được", GHI = "Được nếu ghi nguồn hoặc khai báo", VP = "Vi phạm";
  const liemchinh = loai("c5-lc", [
    [DUOC, "Viết \"Hà Nội là thủ đô của Việt Nam\" mà không dẫn nguồn", "Kiến thức phổ thông."], [DUOC, "Nhờ bạn cùng phòng nghe thử bài thuyết trình và góp ý", "Góp ý là chuyện bình thường."], [DUOC, "Hỏi giảng viên xem đề tài của mình có quá rộng không", "Hỏi là cách học."], [DUOC, "Dùng số liệu do chính nhóm khảo sát cho bài này", "Dữ liệu của nhóm, mô tả cách thu thập trong bài."], [DUOC, "Dùng phần mềm tra từ điển khi đọc tài liệu tiếng Anh", "Công cụ để hiểu, không viết thay bạn."],
    [GHI, "Đưa một biểu đồ từ báo cáo của Cục Thống kê vào bài", "Phải ghi nguồn dưới biểu đồ."], [GHI, "Diễn đạt lại ý của một bài báo bằng lời mình", "Chữ là của bạn, ý là của người khác."], [GHI, "Môn học cho phép dùng AI tìm ý, bạn dùng Gemini để gợi ý dàn bài", "Khai báo công cụ và việc đã nhờ."], [GHI, "Dùng ảnh CC BY làm bìa báo cáo", "Ghi tác giả và giấy phép."], [GHI, "Dùng lại một đoạn trong tiểu luận năm ngoái của mình, giảng viên đã đồng ý", "Ghi rõ đoạn đó lấy từ bài nào để không thành tự đạo văn."],
    [VP, "Nộp nguyên đoạn AI viết trong môn cấm dùng AI", "Vượt mức cho phép và che giấu."], [VP, "Dịch một bài tiếng Anh rồi nộp như bài mình viết", "Dịch không đổi tác giả của ý."], [VP, "Thêm ba tài liệu tham khảo mà mình chưa từng mở", "Khai nguồn không có thật với bài của mình."], [VP, "Sửa hai con số khảo sát cho kết quả đẹp hơn", "Ngụy tạo số liệu."], [VP, "Ghi tên bạn không làm gì vào danh sách thành viên", "Ghi khống người đóng góp."], [VP, "Dùng công cụ làm mờ dấu vết AI để qua mặt máy phát hiện", "Cố ý lừa người chấm."],
  ]);
  const ontap = cau("c5-on", [
    ["Mã độc tống tiền làm gì với máy của bạn?", ["Mã hóa tệp rồi đòi tiền mở khóa", "Ghi lén bàn phím rồi gửi đi", "Hiện liên tục nhiều cửa sổ rao bán hàng", "Làm máy nóng và chạy chậm dần"], "Có bản sao tách rời thì không cần trả tiền."],
    ["Cách chống mã độc tống tiền hiệu quả nhất về dữ liệu là gì?", ["Có bản sao để tách khỏi máy", "Đặt mật khẩu cho từng tệp", "Đổi tên tệp quan trọng", "Tắt máy mỗi đêm"], "Tệp có mật khẩu vẫn bị mã hóa chồng lên."],
    ["Vì sao kẻ lừa đảo thường đặt hạn 10 phút?", ["Để bạn không kịp kiểm tra", "Vì hệ thống của chúng tự tắt", "Để tiết kiệm tiền tin nhắn", "Vì luật yêu cầu ghi thời hạn"], "Kéo dài thời gian là cách phòng vệ rẻ nhất."],
    ["Sếp gọi hình yêu cầu chuyển tiền gấp, hình và giọng rất giống. Làm gì?", ["Gọi lại vào số đã lưu để xác nhận", "Chuyển vì đã thấy tận mặt", "Yêu cầu sếp quay mặt sang trái", "Chuyển một nửa trước cho an toàn"], "Deepfake làm giả được cả mặt và giọng."],
    ["Theo hướng dẫn mới của NIST, yếu tố nào của mật khẩu quan trọng nhất?", ["Độ dài", "Số ký hiệu đặc biệt", "Chữ hoa ở đầu", "Đổi mỗi 30 ngày"], "Bắt đổi định kỳ khiến người ta chỉ thêm số 1, 2, 3 ở cuối."],
    ["Dùng một mật khẩu mạnh cho mọi trang có rủi ro gì?", ["Một trang bị lộ là mất tất cả", "Máy tính phải nhớ quá nhiều", "Trang web từ chối mật khẩu trùng", "Không có rủi ro vì nó mạnh"], "Kẻ xấu lấy mật khẩu lộ ở trang này thử sang trang khác."],
    ["Hình thức xác thực hai lớp nào yếu nhất trong các cách sau?", ["Mã gửi qua tin nhắn SMS", "Ứng dụng tạo mã", "Khóa bảo mật vật lý", "Passkey trên điện thoại"], "SIM có thể bị chiếm, tin nhắn có thể bị đọc trộm. Vẫn hơn là không bật."],
    ["Cookie theo dõi trang bạn đã xem là loại dấu chân nào?", ["Bị động", "Chủ động", "Ẩn danh", "Tạm thời"], "Bạn không tự đăng gì cả."],
    ["Từ 1/1/2026, văn bản nào là luật chính về dữ liệu cá nhân ở Việt Nam?", ["Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15", "Nghị định 13/2023/NĐ-CP về dữ liệu cá nhân", "Luật Trí tuệ nhân tạo 134/2025/QH15", "Luật Sở hữu trí tuệ sửa đổi năm 2025"], "Kèm Nghị định 356/2025/NĐ-CP. Nghị định 13 đã bị thay thế."],
    ["Bảng đã xóa họ tên nhưng còn ngày sinh, phường, giới tính. Đã an toàn chưa?", ["Chưa, ghép ba cột có thể ra đúng một người", "Rồi, vì không còn cột họ tên nào trong bảng", "Rồi, vì ngày sinh là dữ liệu cơ bản", "Chưa, vì thiếu cột số điện thoại"], "Các cột này gọi là định danh gián tiếp."],
    ["Bảng đạt k = 5 nghĩa là gì?", ["Mỗi tổ hợp đặc điểm có ít nhất 5 người", "Bảng có 5 cột đã được mã hóa", "Có 5 người được phép xem bảng", "Mỗi người xuất hiện đúng 5 lần ở trong bảng"], "Người trong nhóm lẫn vào nhau."],
    ["Đổi tuổi 47 thành nhóm 40 đến 49 là cách nào?", ["Khái quát hóa", "Giả danh", "Mã hóa", "Cắt bỏ"], "Giảm độ chi tiết để nhiều người giống nhau."],
    ["Làm khảo sát về món chè yêu thích. Cột nào nên bỏ ngay từ phiếu hỏi?", ["Số căn cước", "Món hay gọi", "Nhóm tuổi", "Số lần mua mỗi tháng"], "Không cần thì đừng thu."],
    ["Nút Đồng ý to và sáng, nút Từ chối phải bấm ba lần mới thấy. Đây là gì?", ["Thiết kế thao túng người dùng", "Thiết kế tiện cho người già", "Yêu cầu của luật bảo vệ dữ liệu", "Lỗi hiển thị của trình duyệt"], "Còn gọi là dark pattern."],
    ["Dùng Wi-Fi quán cà phê, việc nào nên tránh nhất?", ["Bỏ qua cảnh báo chứng chỉ của web", "Đọc báo trên trang có HTTPS", "Dùng 4G của mình để chuyển tiền", "Xem bản đồ tìm đường về"], "Cảnh báo chứng chỉ có thể là dấu hiệu bị chen giữa."],
    ["Quy tắc 20-20-20 yêu cầu gì?", ["Mỗi 20 phút nhìn xa 6 mét trong 20 giây", "Mỗi 20 phút đứng dậy đi 20 bước chân", "Mỗi ngày dùng máy tối đa 20 phút, 20 lần", "Ngồi cách màn hình 20 cm trong 20 phút"], "20 feet là khoảng 6 mét."],
    ["Trước khi bán điện thoại cũ, cần làm gì?", ["Thoát tài khoản và xóa sạch dữ liệu", "Chỉ cần tháo thẻ SIM và thẻ nhớ ra khỏi máy", "Xóa vài tấm ảnh riêng tư nhất", "Tắt nguồn trong 24 giờ"], "Người mua có thể khôi phục thứ chưa xóa đúng cách."],
    ["Thay năm từ đồng nghĩa trong một đoạn chép về, có ghi nguồn. Đây là gì?", ["Vẫn là đạo văn", "Diễn đạt lại đúng cách", "Trích dẫn trực tiếp hợp lệ", "Tự đạo văn"], "Hoặc viết lại bằng lời mình, hoặc đặt trong ngoặc kép."],
    ["Nộp lại bài tiểu luận kỳ trước cho môn khác mà không nói gì là lỗi gì?", ["Tự đạo văn", "Ngụy tạo số liệu", "Không có lỗi vì bài của mình", "Vi phạm bản quyền ảnh"], "Người chấm tưởng đó là công sức mới."],
    ["Thông tư 49/2026 coi AI là gì trong học tập, nghiên cứu?", ["Công cụ hỗ trợ", "Đồng tác giả", "Nguồn trích dẫn chính", "Hành vi bị cấm hoàn toàn"], "Người học chịu trách nhiệm về bài."],
    ["Môn học không nói gì về việc dùng AI. Nên làm thế nào?", ["Hỏi giảng viên trước khi dùng", "Dùng thoải mái vì không bị cấm", "Dùng rồi giấu đi cho chắc", "Đợi bị hỏi thì mới nói"], "Hỏi một câu rẻ hơn giải trình một buổi."],
    ["Máy phát hiện AI báo bài của bạn \"98% do AI\" trong khi bạn tự viết. Bằng chứng nào tốt nhất?", ["Lịch sử phiên bản và các bản nháp", "Kết quả của một máy phát hiện khác", "Lời cam đoan viết tay của bạn", "Điểm số các môn học trước"], "Quá trình viết là thứ máy không làm giả thay bạn."],
    ["Lớp có rất ít người dùng AI. Tỉ lệ oan trong số bài bị gắn cờ sẽ thế nào?", ["Cao, dù máy nhầm ít", "Thấp, vì ít người dùng AI", "Bằng đúng tỉ lệ nhầm của máy", "Bằng 0 nếu máy bắt đúng 100%"], "Càng ít bài AI thật, cờ càng rơi vào người viết thật."],
    ["Ảnh nào bạn nên nghĩ kỹ trước khi đăng?", ["Ảnh vé máy bay còn mã đặt chỗ", "Ảnh ly cà phê trên bàn gỗ ở quán", "Ảnh bầu trời buổi chiều", "Ảnh bìa một cuốn sách"], "Mã đặt chỗ có thể mở ra thông tin chuyến bay của bạn."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[19] = {
    title: "Chương 5: An toàn, sức khỏe, liêm chính và đạo đức AI", SO, THAM, UY, TRAC, BT, CB, NC, KO, DUOC, GHI, VP, hopthu, nhaycam, liemchinh, ontap,
    acts: [{ id: "hopthu", n: "Trò chơi 1. Tin này giăng bẫy gì?" }, { id: "nhaycam", n: "Trò chơi 2. Cơ bản hay nhạy cảm?" }, { id: "andanh", n: "Trò chơi 3. Che đủ mà vẫn dùng được" }, { id: "liemchinh", n: "Trò chơi 4. Được, phải ghi rõ, hay vi phạm?" }, { id: "detector", n: "Bài tập 5. Bao nhiêu người bị oan?" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "ad-tuoi": "Ẩn danh hóa: giữ nhóm tuổi", "ad-noi": "Ẩn danh hóa: giữ nơi ở", "ad-gioi": "Ẩn danh hóa: giữ giới tính", "dt-co": "Bài tập 5: tổng số bài bị gắn cờ", "dt-oan": "Bài tập 5: số bài bị oan", "dt-ti": "Bài tập 5: phần oan trong số bị gắn cờ", "dt-lot": "Bài tập 5: bài AI lọt qua" },
  };
})();
