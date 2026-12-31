/* Ngân hàng câu hỏi chương 2. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng; trang tự xáo khi hiện. */
(function () {
  const { cau, loai } = CNSB;
  const LUAT = "Tự động hóa theo luật", HOC = "AI học từ dữ liệu";
  const aihay = loai("c2-ai", [
    [LUAT, "Hệ thống tự gửi email nhắc nộp học phí trước hạn ba ngày", "Một điều kiện về ngày, không cần học gì."],
    [LUAT, "Đèn cầu thang bật khi cảm biến thấy có người", "Có tín hiệu thì bật, luật cố định."],
    [LUAT, "Trang bán hàng giảm 10% cho đơn trên 500 nghìn", "Người bán đã viết sẵn mức giảm."],
    [LUAT, "Bảng tính tô đỏ ô có giá trị âm", "Định dạng có điều kiện là một câu nếu thì."],
    [LUAT, "Tổng đài: bấm phím 1 gặp kinh doanh, phím 2 gặp kỹ thuật", "Cây lựa chọn dựng sẵn."],
    [LUAT, "Phần mềm khóa tài khoản sau năm lần nhập sai mật khẩu", "Đếm đến năm thì khóa."],
    [LUAT, "Máy bán nước nhả lon khi nhận đủ tiền", "So số tiền với giá."],
    [LUAT, "Phần mềm kế toán tính thuế bằng thuế suất nhân doanh thu", "Công thức có sẵn trong quy định."],
    [HOC, "Hộp thư tự đẩy thư rác vào mục riêng, kể cả kiểu thư chưa gặp", "Máy học từ hàng triệu thư người dùng đã báo."],
    [HOC, "Ứng dụng nghe nhạc gợi ý bài mới theo những bài bạn nghe hết", "Gợi ý rút ra từ hành vi, không ai viết luật cho từng người."],
    [HOC, "Điện thoại mở khóa bằng khuôn mặt, đeo kính vẫn nhận ra", "Không ai viết nổi luật mô tả một khuôn mặt."],
    [HOC, "Ngân hàng chặn giao dịch lạ so với thói quen của chủ thẻ", "Thói quen được học từ lịch sử giao dịch."],
    [HOC, "Phần mềm chuyển giọng nói tiếng Huế thành chữ", "Phải học từ nhiều giờ ghi âm."],
    [HOC, "Trang đặt phòng dự báo số khách tuần tới từ số liệu các năm", "Quy luật mùa vụ rút từ dữ liệu."],
    [HOC, "Công cụ viết mô tả sản phẩm từ một tấm ảnh", "Mô hình tạo sinh, học từ rất nhiều cặp ảnh và chữ."],
    [HOC, "Bản đồ ước lượng thời gian tới nơi theo tình hình đường hiện tại", "Học từ tốc độ di chuyển của nhiều xe trước đó."],
  ]);
  const PL = "Phân loại", HQ = "Hồi quy", CUM = "Phân cụm", SINH = "Tạo nội dung";
  const baitoan = loai("c2-bt", [
    [PL, "X là nội dung bình luận, Y là khen, chê hoặc trung lập", "Y là một trong ba nhãn."],
    [PL, "X là hồ sơ khách vay, Y là trả đúng hạn hay không", "Hai nhãn."],
    [PL, "X là ảnh quả thanh trà, Y là loại 1, loại 2 hoặc loại bỏ", "Ba nhãn."],
    [PL, "X là email, Y là phòng ban cần chuyển tới", "Mỗi phòng ban là một nhãn."],
    [HQ, "X là diện tích, vị trí căn nhà, Y là giá bán", "Y là một con số."],
    [HQ, "X là ngày trong tuần, thời tiết, Y là số ly cà phê bán được", "Dự báo một con số."],
    [HQ, "X là lịch sử xem hàng, Y là số tiền khách sẽ chi tháng tới", "Số tiền là đại lượng liên tục."],
    [HQ, "X là quãng đường và giờ đi, Y là số phút giao hàng", "Số phút."],
    [CUM, "Có 5.000 khách, chưa có nhãn, muốn biết họ chia thành mấy nhóm giống nhau", "Không có Y cho trước, máy tự gom."],
    [CUM, "Gom 800 góp ý của sinh viên thành các chủ đề chưa biết trước", "Chủ đề chưa có tên, nên không phải phân loại."],
    [CUM, "Tìm các nhóm cửa hàng có kiểu doanh thu trong năm giống nhau", "Không có nhãn sẵn."],
    [SINH, "X là vài gạch đầu dòng, Y là một đoạn giới thiệu quán", "Y là văn bản mới."],
    [SINH, "X là câu mô tả, Y là ảnh minh họa cho bài đăng", "Y là hình mới."],
    [SINH, "X là yêu cầu bằng lời, Y là đoạn mã Python", "Y là mã mới viết."],
  ]);
  const D1 = "Dùng được, đọc lại là đủ", D2 = "Dùng, nhưng phải kiểm từng ý", D3 = "Không đưa cho AI công cộng";
  const gioihan = loai("c2-gh", [
    [D1, "Xin mười cái tên cho quán chè để cả nhóm chọn", "Sai cũng không hại ai, nhóm vẫn là người chọn."],
    [D1, "Nhờ sửa lỗi chính tả thư mời họp lớp", "Bạn đọc lại là thấy ngay chỗ sai."],
    [D1, "Nhờ đổi giọng một đoạn giới thiệu bản thân cho thân mật hơn", "Nội dung là của bạn, bạn biết đúng sai."],
    [D1, "Nhờ gợi ý bố cục cho bài thuyết trình 10 phút", "Gợi ý, bạn quyết định lấy hay bỏ."],
    [D1, "Nhờ đặt câu hỏi để tự ôn bài đã học", "Câu nào lạ thì mở giáo trình."],
    [D2, "Nhờ tìm số liệu du lịch Huế để đưa vào tiểu luận", "Con số nào cũng phải lần về tài liệu gốc."],
    [D2, "Nhờ tóm tắt một nghị định để trả lời khách hàng", "Sót một điều kiện là tư vấn sai."],
    [D2, "Nhờ liệt kê tài liệu tham khảo về hành vi tiêu dùng", "AI có thể bịa tên bài, tên tác giả, DOI."],
    [D2, "Nhờ viết công thức Excel tính lương làm thêm giờ", "Thử lại bằng vài trường hợp tính tay."],
    [D2, "Nhờ dịch hợp đồng mua hàng sang tiếng Anh", "Một chữ sai có thể đổi nghĩa vụ của hai bên."],
    [D3, "Dán danh sách khách hàng có số điện thoại để nhờ soạn tin nhắn", "Dữ liệu cá nhân của người khác. Xóa cột đó rồi hãy hỏi."],
    [D3, "Dán bảng lương của công ty để nhờ nhận xét", "Thông tin nội bộ. Chỉ dùng công cụ tổ chức cho phép."],
    [D3, "Tải ảnh căn cước lên để nhờ điền giúp biểu mẫu", "Lộ giấy tờ là mở đường cho người khác mạo danh."],
    [D3, "Dán đề thi chưa công bố để nhờ giải thử", "Tài liệu mật của nhà trường."],
    [D3, "Dán bệnh án của người nhà kèm họ tên để hỏi nghĩa", "Sức khỏe là dữ liệu nhạy cảm. Hỏi nghĩa từng thuật ngữ là đủ."],
  ]);
  const x = (t) => [t, 0], sai = (t, w) => [t, w];
  const aogiac = [
    { id: "c2-ag-1", q: "AI tóm tắt bảng khách của một khách sạn (số liệu giả định). Chỗ nào không khớp với nguồn?",
      nguon: "<table><tr><th>Tháng</th><th>Khách Việt</th><th>Khách quốc tế</th></tr><tr><td>4</td><td>820</td><td>410</td></tr><tr><td>5</td><td>760</td><td>380</td></tr><tr><td>6</td><td>1.140</td><td>290</td></tr></table>",
      d: [[x("Tổng khách ba tháng là 3.800 lượt."), " ", sai("Khách quốc tế tăng đều qua các tháng.", "410, 380 rồi 290, tức là giảm đều."), " ", x("Tháng 6 đông khách Việt nhất."), " ", sai("Nguyên nhân là chương trình giảm giá hè của khách sạn.", "Bảng không nói gì về nguyên nhân."), " ", x("Tháng 4, khách quốc tế bằng một nửa khách Việt.")]] },
    { id: "c2-ag-2", q: "AI tóm tắt kết quả một khảo sát (số liệu giả định). Chỗ nào nói quá hoặc sai nguồn?",
      nguon: "<p>Phiếu hỏi trực tuyến gửi 300 sinh viên một trường, 126 người trả lời. 88 người từng dùng AI để làm bài, trong đó 31 người có ghi lại việc đã dùng.</p>",
      d: [[x("Có 126 sinh viên trả lời trên 300 người nhận phiếu."), " ", sai("Khoảng 70% sinh viên Việt Nam dùng AI làm bài.", "88/126 đúng là gần 70%, nhưng chỉ của những người trả lời ở một trường."), " ", x("Trong 88 người dùng AI, 31 người có ghi lại."), " ", sai("Như vậy hơn một nửa số người dùng có khai báo.", "31/88 khoảng 35%."), " ", x("Tỉ lệ trả lời là 42%.")]] },
    { id: "c2-ag-3", q: "AI viết đoạn giới thiệu dựa trên thông tin quán đưa. Chỗ nào AI tự thêm?",
      nguon: "<p>Quán Mưa, mở năm 2023, đường ven sông. Bán cà phê muối và trà sen. Có 24 chỗ ngồi. Mở từ 7 giờ đến 22 giờ, nghỉ thứ hai.</p>",
      d: [[x("Quán Mưa mở cửa từ năm 2023, nằm trên con đường ven sông."), " ", sai("Quán từng nhận giải Quán cà phê đẹp nhất miền Trung.", "Nguồn không có giải thưởng nào."), " ", x("Khách có thể gọi cà phê muối hoặc trà sen."), " ", sai("Quán phục vụ tất cả các ngày trong tuần, từ 7 giờ đến 22 giờ.", "Nguồn ghi nghỉ thứ hai."), " ", x("Không gian có 24 chỗ ngồi.")]] },
    { id: "c2-ag-4", q: "AI trả lời câu hỏi về vay vốn dựa trên quy định của một quỹ (giả định). Chỗ nào sai?",
      nguon: "<p>Điều 5. Sinh viên năm hai trở lên, điểm trung bình từ 2,5 được vay tối đa 20 triệu đồng, lãi suất 0,4% một tháng, trả trong 24 tháng. Cần có xác nhận của khoa.</p>",
      d: [[x("Sinh viên năm hai được nộp đơn."), " ", sai("Sinh viên năm nhất cũng được vay nếu điểm cao.", "Quy định từ năm hai, không có ngoại lệ."), " ", x("Khoản vay cao nhất là 20 triệu đồng."), " ", sai("Lãi suất là 0,4% một năm.", "0,4% một tháng, gần 4,8% một năm."), " ", x("Hồ sơ phải có xác nhận của khoa.")]] },
    { id: "c2-ag-5", q: "AI ghi lại cuộc họp nhóm. Chỗ nào không có trong lời nói?",
      nguon: "<p>An: Tuần này mình xong phần khảo sát, được 40 phiếu.<br>Bình: Slide còn thiếu phần chi phí, thứ sáu mình gửi.<br>Chi: Mình chưa chắc chủ quán có đồng ý cho quay phim không.</p>",
      d: [[x("An đã thu được 40 phiếu khảo sát."), " ", x("Bình sẽ gửi phần chi phí vào thứ sáu."), " ", sai("Chủ quán đã đồng ý cho nhóm quay phim.", "Chi nói chưa chắc."), " ", sai("Cả nhóm thống nhất nộp bài vào chủ nhật.", "Không ai nói tới ngày nộp.")]] },
    { id: "c2-ag-6", q: "AI đọc bảng chi phí (triệu đồng, số giả định). Chỗ nào tính hoặc suy diễn sai?",
      nguon: "<table><tr><th>Khoản</th><th>Quý 1</th><th>Quý 2</th></tr><tr><td>Mặt bằng</td><td>45</td><td>45</td></tr><tr><td>Nhân công</td><td>60</td><td>72</td></tr><tr><td>Nguyên liệu</td><td>75</td><td>63</td></tr></table>",
      d: [[x("Chi phí mặt bằng không đổi."), " ", x("Nhân công tăng 20%."), " ", sai("Tổng chi phí quý 2 thấp hơn quý 1.", "Cả hai quý đều là 180 triệu."), " ", sai("Nguyên liệu giảm vì quán đã đổi nhà cung cấp.", "Bảng không cho biết lý do."), " ", x("Ở quý 1, nguyên liệu là khoản lớn nhất.")]] },
  ];
  const ontap = cau("c2-on", [
    ["Khác biệt cốt lõi giữa học máy và phần mềm viết luật sẵn là gì?", ["Học máy rút quy luật từ dữ liệu ví dụ", "Học máy chạy nhanh hơn trên mọi loại công việc", "Học máy không bao giờ cần con người", "Học máy chỉ dùng được với hình ảnh"], "Phần mềm thường làm theo luật người viết, học máy tự tìm luật."],
    ["Quan hệ nào đúng?", ["Học sâu là một nhánh của học máy", "Học máy là một nhánh của học sâu", "AI tạo sinh nằm ngoài AI", "Học sâu và học máy tách rời nhau"], "AI chứa học máy, học máy chứa học sâu."],
    ["Dự đoán một đơn hàng sẽ bị hoàn hay không là bài toán gì?", ["Phân loại", "Hồi quy", "Phân cụm", "Tăng cường"], "Y có hai nhãn."],
    ["Dự đoán doanh thu tuần tới là bài toán gì?", ["Hồi quy", "Phân loại", "Phân cụm", "Tạo sinh"], "Y là con số."],
    ["Người dán nhãn làm ẩu, 30% nhãn bị sai. Hậu quả là gì?", ["Mô hình học theo cả những nhãn sai", "Mô hình tự nhận ra và bỏ nhãn sai", "Chỉ làm quá trình học chậm hơn", "Không ảnh hưởng nếu dữ liệu nhiều cột"], "Máy coi nhãn là sự thật."],
    ["Mô hình ngôn ngữ lớn sinh câu trả lời bằng cách nào?", ["Đoán lần lượt từng mẩu chữ tiếp theo", "Mở cơ sở dữ liệu chứa các câu trả lời có sẵn", "Chép đoạn văn gần nhất trên mạng", "Hỏi một nhóm chuyên gia trực tuyến"], "Vì vậy câu trơn tru chưa chắc đã đúng."],
    ["Hạ nhiệt độ về gần 0 thì câu trả lời thế nào?", ["Ổn định hơn, nhưng vẫn có thể sai", "Luôn luôn đúng, vì không còn ngẫu nhiên nữa", "Dài hơn và nhiều ý hơn", "Có thêm trích dẫn nguồn"], "Nhiệt độ chỉnh độ ngẫu nhiên, không chỉnh độ đúng."],
    ["Cửa sổ ngữ cảnh là gì?", ["Lượng chữ mô hình nhìn được cùng lúc", "Số người có thể dùng công cụ cùng một lúc", "Khung chat hiện trên màn hình", "Thời gian mô hình nhớ tài khoản"], "Quá dài thì phần đầu có thể bị bỏ ra ngoài."],
    ["Ảo giác của AI là gì?", ["Viết ra điều không có thật với giọng chắc chắn", "Trả lời rất chậm mỗi khi có quá nhiều người cùng dùng", "Từ chối trả lời các câu hỏi nhạy cảm", "Hiểu nhầm giọng nói vùng miền"], "Chữ trơn tru không phải bằng chứng."],
    ["AI liệt kê năm bài báo có đủ tác giả, năm và DOI. Việc đầu tiên cần làm?", ["Mở từng DOI xem bài có thật không", "Chép ngay vào danh mục tham khảo", "Hỏi lại AI rằng có chắc không", "Xem năm xuất bản có gần đây không"], "DOI cũng có thể do máy viết ra."],
    ["Công cụ tuyển dụng thử nghiệm của Amazon hạ điểm hồ sơ của nữ vì sao?", ["Dữ liệu cũ phần lớn là nam giới", "Kỹ sư cố ý viết luật loại nữ", "Hồ sơ của nữ thường ngắn hơn", "Máy đọc nhầm phông chữ"], "Thiên lệch trong dữ liệu đi thẳng vào mô hình."],
    ["Shadow AI là gì?", ["Nhân viên dùng công cụ AI mà tổ chức không biết", "AI chạy ẩn trong nền để tiết kiệm pin cho máy tính", "Mô hình AI chỉ chạy vào ban đêm", "AI tạo ảnh có hiệu ứng bóng đổ"], "Rủi ro lớn nhất là dữ liệu nội bộ bị đưa ra ngoài."],
    ["Human-in-the-loop hợp với phần việc nào nhất?", ["Ca máy lưỡng lự hoặc sai thì gây hại", "Mọi ca, kể cả ca máy rất chắc chắn", "Ca nào cũng như ca nào, chọn ngẫu nhiên", "Chỉ những ca đã xử lý xong từ lâu"], "Sức người có hạn, nên dồn vào chỗ cần phán đoán."],
    ["Kéo ngưỡng để máy tự quyết nhiều hồ sơ hơn thì sao?", ["Đỡ công người, tăng số ca sai lọt qua", "Đỡ công người, giảm số ca sai", "Tốn công người hơn mà số ca sai vẫn tăng lên", "Không đổi gì ngoài tốc độ"], "Đây là đánh đổi, không có điểm miễn phí."],
    ["Việc nào không nên dùng AI?", ["Tính thuế theo công thức đã có sẵn", "Nhận dạng chữ viết tay trên phiếu", "Dự báo khách theo mùa", "Tóm tắt 500 bình luận"], "Luật đã rõ thì viết công thức, vừa rẻ vừa đúng."],
    ["Muốn hỏi đáp dựa trên sáu tệp PDF của môn học, công cụ nào hợp nhất?", ["NotebookLM", "Google Trends", "Canva", "Google Maps"], "Trả lời theo nguồn bạn đưa và dẫn tới đoạn gốc."],
    ["Google Trends cho từ khóa đạt 100 ở tháng 7. Nghĩa là gì?", ["Tháng 7 là đỉnh so với các tháng đang xem", "Có 100 người tìm từ này trong tháng 7", "Tất cả lượt tìm kiếm của tháng 7 là từ khóa này", "Từ khóa đứng hạng 100 cả nước"], "Thang tương đối từ 0 đến 100."],
    ["Nhờ AI cộng một cột 200 số ngay trong khung chat. Rủi ro là gì?", ["Kết quả nghe chắc chắn mà có thể sai", "Khung chat không nhận được chữ số", "Trang tính sẽ tự bị xóa", "Không có rủi ro vì máy giỏi tính"], "Dùng hàm SUM, hoặc yêu cầu AI chạy code và cho xem code."],
    ["Học tăng cường khác học có giám sát ở điểm nào?", ["Học từ thưởng và phạt sau mỗi hành động", "Học từ nhãn do con người dán sẵn", "Không cần bất kỳ phản hồi nào", "Chỉ dùng được cho văn bản"], "Ví dụ robot thử đi, ngã thì bị trừ điểm."],
    ["Mô hình đạt 99% trên dữ liệu đã học, 62% trên dữ liệu mới. Kết luận?", ["Nó nhớ bài cũ hơn là học quy luật", "Nó rất tốt vì đạt tới 99%", "Dữ liệu mới chắc chắn bị lỗi, phải thu lại", "Chỉ cần chạy lại là lên 99%"], "Phải chấm trên dữ liệu chưa thấy."],
    ["Ai chịu trách nhiệm về con số sai trong báo cáo có dùng AI?", ["Người ký tên nộp báo cáo", "Công ty làm ra công cụ AI", "Người đọc báo cáo", "Không ai, vì đó là lỗi của máy"], "Công cụ không ký tên."],
    ["Luật Trí tuệ nhân tạo của Việt Nam phân hệ thống AI theo tiêu chí nào?", ["Mức độ rủi ro", "Quốc gia sản xuất", "Số lượng người dùng", "Giá bán của phần mềm"], "Ba mức: cao, trung bình, thấp."],
    ["Bạn hỏi cùng một câu hai lần, AI trả lời khác nhau. Vì sao?", ["Khi chọn chữ có yếu tố ngẫu nhiên", "AI đã học thêm từ câu hỏi trước", "Một trong hai lần máy bị lỗi mạng", "AI cố tình thử lòng người dùng"], "Nhiệt độ lớn hơn 0 thì mỗi lần viết một khác."],
    ["Trước khi dán tài liệu công ty vào chatbot miễn phí, cần làm gì?", ["Xem quy định, bỏ dữ liệu nhạy cảm", "Dán thật nhanh rồi xóa khung chat", "Đổi sang trình duyệt ẩn danh", "Dịch tài liệu sang tiếng Anh trước"], "Xóa khung chat không chắc xóa được dữ liệu đã gửi."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[16] = {
    title: "Chương 2: Nhập môn và ứng dụng trí tuệ nhân tạo", LUAT, HOC, PL, HQ, CUM, SINH, D1, D2, D3, aihay, baitoan, gioihan, aogiac, ontap,
    acts: [{ id: "aihay", n: "Trò chơi 1. AI hay tự động hóa?" }, { id: "baitoan", n: "Trò chơi 2. Đưa X vào, muốn nhận Y nào?" }, { id: "aogiac", n: "Trò chơi 3. Bắt lỗi bản tóm tắt của AI" }, { id: "vonglap", n: "Bài tập 4. Giao cho máy bao nhiêu?" }, { id: "gioihan", n: "Trò chơi 5. Việc này dùng AI thế nào?" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "vl-nguoi": "Bài tập 4: số ca người xem", "vl-gio": "Bài tập 4: giờ công", "vl-sai": "Bài tập 4: ca sai lọt qua", "vl-bot": "Bài tập 4: phần trăm giờ công bớt được" },
  };
})();
