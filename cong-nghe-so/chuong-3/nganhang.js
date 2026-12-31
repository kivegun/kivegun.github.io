/* Ngân hàng câu hỏi chương 3. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng; trang tự xáo khi hiện. */
(function () {
  const { cau, loai } = CNSB;
  const GOI = "Gọi điện, họp nhanh", TIN = "Tin nhắn nhóm", MAIL = "Email", TL = "Tài liệu chung";
  const kenh = loai("c3-ke", [
    [GOI, "Còn 20 phút nữa thuyết trình, tệp slide không mở được", "Gấp và phải xử lý cùng nhau."],
    [GOI, "Hai bạn trong nhóm hiểu nhầm nhau, càng nhắn càng căng", "Nghe giọng nhau dễ gỡ hơn chữ."],
    [GOI, "Cả nhóm chưa thống nhất nổi hướng đề tài sau hai ngày nhắn tin", "Rắc rối, cần hỏi đáp qua lại liên tục."],
    [GOI, "Phát hiện tài khoản ngân hàng của câu lạc bộ vừa bị trừ tiền lạ", "Phải chặn ngay, không chờ ai đọc tin."],
    [TIN, "Báo nhóm rằng mình đến trễ mười phút", "Ngắn, cần biết sớm, không cần lưu."],
    [TIN, "Hỏi nhanh xem tối nay họp ở phòng nào", "Một câu hỏi, một câu trả lời."],
    [TIN, "Nhắc cả nhóm mang thẻ sinh viên vào sáng mai", "Đơn giản và gần hạn."],
    [TIN, "Hỏi bạn cùng nhóm đã nhận được tệp chưa", "Chỉ cần đáp có hoặc chưa."],
    [MAIL, "Xin giảng viên cho nộp bài trễ hai ngày vì lý do sức khỏe", "Trang trọng, cần lưu lại lời đồng ý."],
    [MAIL, "Mời một doanh nghiệp cho nhóm phỏng vấn tuần sau", "Người ngoài, cần giới thiệu đầy đủ."],
    [MAIL, "Gửi báo giá và điều kiện thanh toán cho khách", "Phải tra lại được về sau."],
    [MAIL, "Nộp hồ sơ thực tập kèm sơ yếu lý lịch", "Trang trọng, có tệp đính kèm."],
    [TL, "Năm người cùng sửa bản báo cáo 20 trang", "Một bản duy nhất, sửa cùng lúc, có lịch sử phiên bản."],
    [TL, "Góp ý từng đoạn cho bài viết của bạn cùng nhóm", "Nhận xét nằm ngay bên đoạn cần sửa."],
    [TL, "Ghi biên bản họp để ai vắng cũng đọc được và bổ sung", "Tin nhắn sẽ trôi, tài liệu thì còn."],
    [TL, "Theo dõi việc ai đang làm gì, hạn nào trong sáu tuần đồ án", "Bảng việc chung, ai mở ra cũng thấy."],
  ]);
  const XEM = "Người xem", NX = "Người nhận xét", SUA = "Người chỉnh sửa", KO = "Không chia sẻ tệp này";
  const quyen = loai("c3-qu", [
    [XEM, "Chủ quán được phỏng vấn muốn đọc báo cáo cuối cùng", "Cần biết kết quả, không cần sửa."],
    [XEM, "Sinh viên khóa sau muốn tham khảo bài mẫu của nhóm", "Đọc là đủ, muốn dùng thì tự tạo bản sao."],
    [XEM, "Gửi lịch thi đấu của câu lạc bộ cho 200 thành viên", "Ai cũng sửa được thì lịch hỏng ngay."],
    [XEM, "Nhà tài trợ muốn xem bảng tổng kết sự kiện", "Người ngoài tổ chức, chỉ cần đọc."],
    [NX, "Giảng viên góp ý bản nháp nhưng không viết thay", "Ghi bên lề, nhóm tự sửa."],
    [NX, "Bạn nhóm khác đọc chéo để bắt lỗi chính tả", "Đề xuất sửa, nhóm bạn duyệt từng chỗ."],
    [NX, "Trưởng phòng duyệt nội dung bài đăng trước khi đăng", "Cần ghi ý kiến, còn người soạn chịu trách nhiệm sửa."],
    [NX, "Chuyên gia kiểm tra số liệu trong bản kế hoạch", "Chỉ ra chỗ sai mà không vô tình đổi số."],
    [SUA, "Thành viên cùng viết chương 2 của báo cáo", "Đang cùng làm trên tệp."],
    [SUA, "Bạn phụ trách nhập số liệu vào bảng chung mỗi tối", "Nhập được thì phải sửa được."],
    [SUA, "Người thay bạn làm trưởng nhóm từ tuần này", "Sẽ quản lý tệp từ nay."],
    [KO, "Thành viên đã rút khỏi nhóm từ tháng trước", "Hết việc thì gỡ quyền."],
    [KO, "Người lạ xin quyền vào bảng có số điện thoại người trả lời", "Dữ liệu cá nhân của người khác. Từ chối."],
    [KO, "Bạn cùng phòng tò mò muốn xem bảng lương nơi bạn thực tập", "Không có nhu cầu công việc."],
    [KO, "Một email lạ xưng là ban tổ chức cuộc thi xin vào thư mục đồ án", "Chưa xác minh được là ai."],
  ]);
  const TOT = "Góp ý làm được ngay", CHUNG = "Chung chung, không biết sửa gì", NGUOI = "Nhắm vào con người";
  const gopy = loai("c3-gy", [
    [TOT, "Bảng 2 thiếu đơn vị tính, bạn thêm chữ triệu đồng vào tiêu đề cột nhé.", "Chỉ đúng chỗ và nêu cách sửa."],
    [TOT, "Đoạn mở đầu dài 12 dòng. Mình nghĩ giữ hai câu cuối là đủ.", "Có vị trí, có đề nghị."],
    [TOT, "Biểu đồ trang 5 dùng năm 2021, trên trang của Cục Thống kê đã có số 2025.", "Nêu vấn đề kèm nơi lấy số mới."],
    [TOT, "Bạn nói phần giá hơi nhanh. Dừng lại vài giây sau mỗi con số thì dễ theo hơn.", "Nói về cách trình bày và đề nghị cụ thể."],
    [TOT, "Nút đặt hàng nằm dưới cùng nên mình phải cuộn mãi mới thấy. Thử đưa lên đầu trang xem.", "Mô tả trải nghiệm và cách sửa."],
    [CHUNG, "Bài ổn đó, cố gắng thêm chút nữa nha.", "Thêm cái gì?"],
    [CHUNG, "Mình thấy nó cứ sao sao ấy.", "Người nhận không biết bắt đầu từ đâu."],
    [CHUNG, "Phần nội dung cần sâu hơn.", "Sâu hơn ở mục nào, bằng số liệu gì?"],
    [CHUNG, "Slide chưa chuyên nghiệp lắm.", "Không nói điểm nào làm nên cảm giác đó."],
    [CHUNG, "Tuyệt vời, không có gì để chê!", "Dễ nghe nhưng không giúp bài tốt hơn."],
    [NGUOI, "Bạn lúc nào cũng làm cẩu thả vậy.", "Quy cho tính cách, không nói lỗi nào."],
    [NGUOI, "Học năm ba rồi mà còn viết thế này à?", "Hạ thấp người viết."],
    [NGUOI, "Đúng là giao cho bạn thì chỉ có hỏng việc.", "Kết tội con người."],
    [NGUOI, "Chắc lại để AI viết hộ chứ bạn làm gì có trình.", "Suy diễn và xúc phạm. Nghi ngờ thì hỏi về nguồn."],
    [NGUOI, "Ai có đầu óc cũng thấy chỗ này sai.", "Chê người thay vì chỉ ra chỗ sai."],
  ]);
  const x = (t) => [t, 0], sai = (t, w) => [t, w];
  const soiemail = [
    { id: "c3-em-1", q: "Thư gửi giảng viên xin nộp bài trễ. Bấm vào những chỗ cần sửa.",
      d: [["Tiêu đề: ", sai("hỏi chút ạ", "Không cho biết lớp nào, việc gì.")], [x("Kính gửi thầy,"), " ", sai("em học lớp thầy dạy,", "Thầy dạy nhiều lớp. Ghi họ tên, mã sinh viên, lớp."), " ", x("tuần qua em bị sốt nên chưa làm xong bài tập 3."), " ", x("Em xin phép nộp vào thứ sáu 15/5."), " ", sai("Thầy trả lời em gấp trong tối nay nha.", "Giục người nhận mà không có lý do chính đáng.")], [x("Em cảm ơn thầy.")]] },
    { id: "c3-em-2", q: "Thư mời chủ quán cho nhóm phỏng vấn. Bấm vào những chỗ cần sửa.",
      d: [["Tiêu đề: ", x("Nhóm sinh viên Trường Đại học Kinh tế, Đại học Huế xin phỏng vấn 20 phút")], [x("Kính gửi anh chị quản lý quán,"), " ", x("chúng em là nhóm bốn sinh viên năm nhất đang làm đồ án về quán cà phê bền vững."), " ", sai("Chúng em cần toàn bộ doanh thu ba năm của quán.", "Đòi thông tin nội bộ ngay thư đầu. Hỏi điều chủ quán có thể chia sẻ."), " ", sai("Khi nào rảnh thì anh chị nhắn lại.", "Không đề xuất thời gian, người nhận phải tự nghĩ. Đưa hai, ba khung giờ."), " ", x("Nội dung phỏng vấn chỉ dùng cho bài học và ẩn tên quán nếu anh chị muốn.")], [x("Trân trọng, Nhóm trưởng, số điện thoại liên hệ ở dưới.")]] },
    { id: "c3-em-3", q: "Thư gửi kết quả khảo sát cho 150 người đã trả lời. Bấm vào những chỗ cần sửa.",
      d: [["Tới: ", sai("150 địa chỉ email của người trả lời", "Mọi người thấy địa chỉ của nhau. Để ở ô BCC.")], ["Tiêu đề: ", x("Kết quả khảo sát thói quen uống cà phê, tháng 4/2026")], [x("Chào bạn, cảm ơn bạn đã dành thời gian trả lời."), " ", x("Tệp đính kèm là bản tóm tắt hai trang."), " ", sai("Bảng thứ hai liệt kê câu trả lời kèm tên từng người.", "Làm lộ câu trả lời của cá nhân. Chỉ gửi số tổng hợp."), " ", x("Nếu không muốn nhận thư nữa, bạn chỉ cần trả lời Dừng.")]] },
    { id: "c3-em-4", q: "Thư nộp bài của trưởng nhóm. Bấm vào những chỗ cần sửa.",
      d: [["Tiêu đề: ", x("[CNS-AI, nhóm 4] Nộp báo cáo đồ án, bản cuối")], [x("Kính gửi thầy, nhóm 4 xin nộp báo cáo đồ án."), " ", sai("File nằm trong máy của bạn An, thầy cần thì em nhờ bạn gửi.", "Thư nộp bài mà không có bài. Đính kèm hoặc gửi đường dẫn đã mở quyền xem."), " ", x("Báo cáo có 18 trang và một phụ lục nhật ký dùng AI."), " ", sai("CÁC BẠN KHÁC KHÔNG LÀM GÌ HẾT Ạ!!!", "Viết hoa và kể tội trong thư nộp bài. Phân công thì ghi trong báo cáo, mâu thuẫn thì xin gặp riêng.")], [x("Em cảm ơn thầy. Lê An, trưởng nhóm 4.")]] },
    { id: "c3-em-5", q: "Thư trả lời khách phàn nàn giao hàng trễ. Bấm vào những chỗ cần sửa.",
      d: [["Tiêu đề: ", x("Về đơn hàng 2047 giao trễ ngày 12/5")], [x("Chào chị, em xin lỗi vì đơn hàng tới trễ hai ngày."), " ", sai("Lỗi là của bên giao hàng, không phải của shop.", "Khách mua của shop. Nhận trách nhiệm trước, việc với bên giao hàng là việc nội bộ."), " ", x("Shop đã hoàn phí giao hàng vào ví của chị lúc 9 giờ sáng nay."), " ", sai("Mong chị xóa giúp đánh giá một sao.", "Đòi hỏi khi đang xin lỗi."), " ", x("Nếu hàng có vấn đề, chị gửi ảnh vào thư này, em đổi trong ngày.")]] },
    { id: "c3-em-6", q: "Thư ứng tuyển thực tập. Bấm vào những chỗ cần sửa.",
      d: [["Từ: ", sai("cogaimuadong_2k8@example.com", "Địa chỉ biệt danh. Dùng email trường hoặc email có họ tên.")], ["Tiêu đề: ", x("Ứng tuyển thực tập sinh tiếp thị số, Nguyễn Minh Thu")], [x("Kính gửi phòng nhân sự,"), " ", x("em đang học năm ba và muốn ứng tuyển vị trí thực tập sinh tiếp thị số."), " ", sai("Em rất yêu thích công ty ABC (đổi tên công ty ở đây).", "Mẫu chép chưa sửa. Đọc lại trước khi gửi."), " ", x("Em gửi kèm sơ yếu lý lịch và hai bài viết đã làm.")]] },
  ];
  const thutu = [
    { id: "c3-tt-1", q: "Bạn vừa chuyển 3 triệu đồng rồi nhận ra mình bị lừa. Xếp các việc cần làm.", buoc: ["Gọi tổng đài ngân hàng yêu cầu chặn giao dịch", "Khóa thẻ, đổi mật khẩu nếu đã lộ mã", "Chụp lại tin nhắn, số tài khoản, biên lai", "Trình báo công an nơi ở", "Báo cho người thân, bạn bè đề phòng"], why: "Tiền chỉ chặn được trong thời gian rất ngắn, nên gọi ngân hàng trước mọi việc khác." },
    { id: "c3-tt-2", q: "Fanpage câu lạc bộ đăng sai số liệu, bình luận chỉ trích tăng nhanh. Xếp các việc cần làm.", buoc: ["Dừng các bài đã hẹn giờ", "Kiểm tra sự việc, chụp lại hiện trạng", "Thống nhất một người trả lời", "Đăng đính chính: sai ở đâu, sửa thế nào", "Theo dõi phản hồi rồi họp rút kinh nghiệm"], why: "Nói trước khi biết rõ sự việc thì dễ phải đính chính lần hai." },
    { id: "c3-tt-3", q: "Tài khoản mạng xã hội của bạn bị chiếm và đang nhắn mượn tiền bạn bè. Bạn vào được trang khôi phục chính thức. Xếp các việc cần làm.", buoc: ["Lấy lại quyền qua trang khôi phục chính thức", "Đổi sang mật khẩu mới chưa dùng ở đâu", "Đăng xuất mọi thiết bị khác", "Bật xác thực hai lớp", "Rà lại ứng dụng lạ đã được cấp quyền"], why: "Chưa đăng xuất thiết bị khác thì kẻ kia vẫn ngồi trong tài khoản. Song song, nhờ bạn thân báo trước cho mọi người đừng chuyển tiền." },
    { id: "c3-tt-4", q: "Nhóm bắt đầu đồ án sáu tuần. Xếp các việc khởi động.", buoc: ["Thống nhất mục tiêu và sản phẩm phải nộp", "Tách thành các việc nhỏ", "Gán mỗi việc cho một người, một ngày hạn", "Đưa lên bảng chung, ai cũng thấy", "Mỗi tuần họp ngắn, chuyển thẻ và gỡ chỗ kẹt"], why: "Chia việc trước khi thống nhất sản phẩm thì sẽ phải chia lại." },
    { id: "c3-tt-5", q: "Có người trong nhóm xóa nhầm ba trang của tài liệu chung. Xếp các việc cần làm.", buoc: ["Báo cả nhóm tạm dừng sửa", "Mở lịch sử phiên bản, tìm bản trước lúc xóa", "Tạo bản sao của phiên bản đó để đối chiếu", "Khôi phục phần bị mất", "Xem lại ai cần quyền chỉnh sửa"], why: "Cả nhóm còn sửa thì khôi phục sẽ đè mất phần mới viết." },
  ];
  const ontap = cau("c3-on", [
    ["Giao tiếp bất đồng bộ có ưu điểm nào?", ["Người nhận có thời gian để nghĩ", "Luôn được trả lời ngay lập tức", "Nghe được giọng nói, thấy nét mặt", "Không cần viết rõ ràng"], "Đổi lại là chậm hơn."],
    ["Việc rắc rối và gấp nên dùng kênh nào?", ["Gọi điện hoặc họp nhanh", "Email dài có đính kèm", "Bình luận trong tài liệu", "Đăng lên trang cá nhân"], "Cần hỏi đáp qua lại liên tục."],
    ["Tiêu đề email nào tốt nhất?", ["[CNS-AI, lớp 02] Xin gia hạn bài tập 3 đến 15/5", "Thưa thầy, em có một việc muốn xin hỏi thầy một chút ạ", "GẤP!!! Thầy đọc giúp em với", "Bài tập"], "Có lớp, việc và thời hạn."],
    ["BCC dùng khi nào?", ["Gửi nhiều người không quen nhau", "Muốn người nhận trả lời thật nhanh", "Gửi tệp có dung lượng lớn", "Gửi cho cấp trên trực tiếp"], "Để không làm lộ địa chỉ của nhau."],
    ["Người chỉ cần biết thông tin, không cần trả lời, để ở ô nào?", ["CC", "Tới", "Tiêu đề", "Chữ ký"], "Ô Tới dành cho người phải hành động."],
    ["Đặc quyền tối thiểu nghĩa là gì?", ["Chỉ cấp quyền vừa đủ cho công việc", "Chỉ trưởng nhóm được mở tệp", "Mọi người trong nhóm đều có quyền ngang nhau", "Cấp quyền sửa rồi thu dần về sau"], "Quyền thừa là chỗ để sự cố xảy ra."],
    ["Giảng viên góp ý bản nháp nên có quyền gì?", ["Nhận xét", "Chỉnh sửa", "Chủ sở hữu", "Không cần quyền"], "Ghi ý kiến bên lề mà không lẫn với bài của nhóm."],
    ["Rủi ro của chế độ \"bất kỳ ai có đường liên kết đều chỉnh sửa được\" là gì?", ["Link bị chuyển tiếp thì người lạ cũng sửa được", "Tệp tự khóa lại khi có quá mười người mở cùng lúc", "Người trong nhóm không còn mở được tệp", "Tệp bị giảm dung lượng lưu trữ"], "Không kiểm soát được đường liên kết đi tới đâu."],
    ["Thẻ Kanban thiếu gì thì dễ bị bỏ quên nhất?", ["Người làm và ngày hạn", "Màu sắc và hình minh họa", "Số thứ tự của thẻ", "Tên của giảng viên"], "Việc của mọi người thường thành việc của không ai."],
    ["Một bạn có sáu thẻ ở cột Đang làm. Nên làm gì?", ["Xong bớt hoặc chuyển thẻ cho người khác", "Chuyển hết sang cột Xong cho gọn", "Thêm một người nữa cùng đứng tên cả sáu thẻ", "Xóa ngày hạn trên các thẻ"], "Làm sáu việc cùng lúc thì việc nào cũng dở dang."],
    ["Trong tài liệu chung, làm sao biết ai đã sửa đoạn nào?", ["Mở lịch sử phiên bản", "Hỏi lần lượt từng thành viên", "Xem ngày tạo tệp", "Tải tệp về rồi mở lại"], "Có người sửa, thời điểm và nút khôi phục."],
    ["Vì sao gửi tệp Word qua lại dễ gây rối?", ["Nhiều bản cùng tồn tại, không rõ bản nào mới", "Word không cho phép hai người cùng dùng phần mềm", "Email không gửi được tệp Word", "Tệp Word bị giảm chất lượng khi gửi"], "Một tệp chung thì chỉ có một bản."],
    ["Tin nhắn \"mẹ ơi con đổi số, chuyển gấp cho con 5 triệu\". Làm gì trước?", ["Gọi vào số cũ của con", "Chuyển một ít để thử", "Nhắn hỏi số tài khoản cho chắc", "Chờ tin nhắn tiếp theo"], "Kiểm tra bằng kênh mình đã biết trước."],
    ["Dấu hiệu chung của phần lớn tin lừa đảo là gì?", ["Giục bạn quyết định thật nhanh", "Luôn viết sai chính tả", "Chỉ gửi vào ban đêm hoặc vào ngày lễ", "Luôn đến từ số nước ngoài"], "Vội thì không kiểm tra. AI giúp kẻ xấu viết đúng chính tả rồi."],
    ["Nhân viên ngân hàng gọi điện xin mã OTP. Nên làm gì?", ["Cúp máy, tự gọi tổng đài chính thức", "Đọc mã nếu họ biết đúng họ tên mình", "Đọc ba số đầu rồi xem họ nói gì", "Xin số tài khoản của người gọi"], "Mã OTP chỉ để bạn tự nhập."],
    ["Viết cả câu bằng chữ hoa trong nhóm chat thường được hiểu là gì?", ["Đang quát", "Đang trân trọng", "Đang đùa", "Đang trích dẫn"], "Muốn nhấn mạnh thì in đậm một từ."],
    ["Câu góp ý nào dùng được?", ["Slide 6 có 90 chữ, cắt còn ba ý chính nhé", "Slide của bạn nhìn chung là không ổn lắm đâu nhé", "Bạn không có khiếu làm slide", "Slide này ai làm mà chán thế"], "Có chỗ, có vấn đề, có cách sửa."],
    ["Trang của câu lạc bộ đăng nhầm. Cách nào thường làm chuyện to thêm?", ["Lặng lẽ xóa bài, chặn bình luận", "Đăng đính chính nêu rõ chỗ sai", "Ghim lời xin lỗi lên đầu trang", "Cử một người trả lời câu hỏi"], "Ảnh chụp màn hình vẫn còn, im lặng bị hiểu là giấu."],
    ["Xác thực hai lớp bảo vệ bạn trong trường hợp nào?", ["Mật khẩu đã bị lộ", "Máy tính bị rơi vỡ", "Mạng Internet bị chậm", "Bạn quên sạc điện thoại"], "Có mật khẩu vẫn chưa vào được."],
    ["Phản ánh hiện trường trên ứng dụng của thành phố cần có gì để xử lý được?", ["Ảnh, địa điểm, thời gian, sự việc", "Lời lẽ thật mạnh để được chú ý", "Danh sách người ủng hộ", "Tên người mà bạn nghi là gây ra"], "Nêu sự việc, không kết tội."],
    ["Trên mạng có ba bài nói ba ngưỡng thuế khác nhau cho người bán hàng. Tin bài nào?", ["Tra văn bản gốc còn hiệu lực rồi đối chiếu", "Bài có nhiều lượt chia sẻ nhất", "Bài đưa ra ngưỡng nằm ở giữa hai bài còn lại", "Bài do người bán hàng lâu năm viết"], "Ngưỡng đã đổi nhiều lần, bài cũ đúng ở thời điểm của nó."],
    ["Quy ước nhóm nên có điều nào nhất?", ["Quyết định cuối cùng được ghi ở đâu", "Ai là người được đổi ảnh đại diện của nhóm", "Mỗi ngày phải nhắn bao nhiêu tin", "Biểu tượng cảm xúc nào được dùng"], "Không có chỗ ghi thì mỗi người nhớ một kiểu."],
    ["Bạn nhận email \"của trường\" yêu cầu đăng nhập lại, địa chỉ gửi là <code>hotro@hce-edu.example.com</code>. Kết luận?", ["Giả mạo, sai tên miền của trường", "Thật, vì có chữ hce và edu", "Thật, vì có logo của trường", "Thật nếu thư không sai chính tả"], "Đọc tên miền từ phải sang: ở đây là example.com."],
    ["Đồ án đã chấm xong. Việc nên làm với thư mục chung?", ["Gỡ quyền thừa, xóa dữ liệu cá nhân", "Mở công khai để lưu làm kỷ niệm", "Đổi tên thư mục thành bản cũ", "Để nguyên vì không ai mở nữa"], "Thư mục bị quên là chỗ rò rỉ dễ nhất."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[17] = {
    title: "Chương 3: Giao tiếp và hợp tác trong môi trường số", GOI, TIN, MAIL, TL, XEM, NX, SUA, KO, TOT, CHUNG, NGUOI, kenh, quyen, gopy, soiemail, thutu, ontap,
    acts: [{ id: "kenh", n: "Trò chơi 1. Dùng kênh nào?" }, { id: "soiemail", n: "Trò chơi 2. Thư này sai ở đâu?" }, { id: "quyen", n: "Trò chơi 3. Cấp quyền gì là vừa?" }, { id: "gopy", n: "Trò chơi 4. Góp ý hay công kích?" }, { id: "thutu", n: "Trò chơi 5. Việc nào làm trước?" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: {},
  };
})();
