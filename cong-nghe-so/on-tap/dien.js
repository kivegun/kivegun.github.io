/* Câu điền chỗ trống. {đúng|sai|sai} là ô chọn, [[đáp án|cách viết khác]] là ô gõ (không phân biệt hoa thường, dấu).
   Chỉ thêm ở CUỐI mỗi mảng. */
(function () {
  const { dien } = ONTHI;
  dien("d1", [
    ['Cửa hàng ghi 412 dòng đơn hàng, đó là {dữ liệu|thông tin|tri thức}. Gom lại thành "chiều thứ Sáu đông nhất" thì thành {thông tin|dữ liệu|trí tuệ}. Biết vì sao thứ Sáu đông và đoán được tuần có lễ sẽ khác thì đã có {tri thức|dữ liệu|thông tin}.', 'Càng lên cao càng cần bối cảnh và hiểu nguyên nhân.'],
    ['Muốn hai từ đồng nghĩa đều được nhận thì nối bằng [[OR|hoặc]]. Muốn kết quả phải có cả hai ý thì dùng {AND|OR|dấu trừ}. Muốn đúng nguyên cụm thì đặt trong {ngoặc kép|ngoặc đơn|dấu sao}.', 'OR mở rộng, AND siết lại, ngoặc kép giữ nguyên thứ tự chữ.'],
    ['Nhóm tự phát phiếu cho 80 tiểu thương, đây là dữ liệu {sơ cấp|thứ cấp}. Số liệu dân số lấy từ niên giám thống kê thì với nhóm là dữ liệu {thứ cấp|sơ cấp}.', 'Hỏi: ai là người thu thập, có phải để phục vụ đúng câu hỏi của mình không.'],
    ['Xóa nhầm tệp trong thư mục đồng bộ thì bản trên đám mây {cũng mất theo|vẫn còn nguyên}. Vì vậy đồng bộ {không phải|chính là} sao lưu.', 'Đồng bộ chép cả lỗi. Sao lưu là bản tách rời, không bị lệnh xóa đi theo.'],
  ]);
  dien("d2", [
    ['Dự báo ngày mai bán bao nhiêu ổ bánh là bài toán {hồi quy|phân loại|gom cụm}. Đoán khách sẽ quay lại hay không là {phân loại|hồi quy|gom cụm}. Để máy tự tìm nhóm khách giống nhau khi chưa có nhãn là {gom cụm|phân loại|hồi quy}.', 'Đầu ra là con số, là nhãn, hay chưa có nhãn.'],
    ['Mô hình đúng 98% trên dữ liệu đã học, 60% trên dữ liệu mới: nó bị {quá khớp|thiếu dữ liệu mới|lệch múi giờ}. Cách sửa hợp lý là {thêm dữ liệu đa dạng|cho học thuộc kỹ hơn|bỏ phần kiểm tra}.', 'Học thuộc kỹ hơn chỉ làm khoảng cách rộng thêm.'],
    ['Khi AI viết ra một tài liệu không tồn tại, người ta gọi là [[ảo giác|hallucination|ao giac]]. Khi AI đánh giá thấp một nhóm người vì dữ liệu cũ vốn như vậy, đó là [[thiên kiến|thiên lệch|bias|định kiến]].', 'Ảo giác là bịa. Thiên kiến là lệch có hệ thống. Cách phòng khác nhau.'],
    ['Mô hình ngôn ngữ viết câu trả lời bằng cách đoán {từ tiếp theo|câu hỏi tiếp theo|trang web tiếp theo} theo xác suất. Vì vậy câu trả lời trôi chảy {chưa chắc đúng|chắc chắn đúng}.', 'Trôi chảy là điều nó được luyện. Đúng thì phải kiểm.'],
    ['Hệ thống gợi ý, con người duyệt rồi mới thực hiện: con người {trong vòng lặp|ngoài vòng lặp}. Việc càng {khó đảo ngược|nhanh xong|rẻ tiền} thì càng cần điểm duyệt này.', 'Gợi ý nhạc sai thì bỏ qua. Chuyển tiền sai thì khó lấy lại.'],
  ]);
  dien("d3", [
    ['Cho người khác góp ý mà không sửa vào bài: quyền {nhận xét|xem|chỉnh sửa}. Chỉ cho đọc: quyền {xem|nhận xét|chỉnh sửa}. Cùng viết: quyền {chỉnh sửa|xem|nhận xét}.', 'Cho ít quyền nhất mà vẫn đủ làm việc.'],
    ['Gửi thư cho 50 người không quen nhau, địa chỉ của họ để ở ô [[Bcc]]. Người cần biết nhưng không phải trả lời để ở ô [[Cc]].', 'Bcc giấu địa chỉ, tránh lộ thông tin của nhau.'],
    ['Việc gấp, cần tranh luận: {gọi hoặc họp ngắn|gửi email dài|đăng thông báo ghim}. Việc cần lưu lại để đối chiếu về sau: {email|cuộc gọi|tin nhắn thoại}.', 'Chọn kênh theo độ gấp và nhu cầu lưu vết.'],
    ['Trên bảng việc, thẻ "Làm slide" thiếu tên người làm và {hạn|màu|ảnh}. Khi cột "Đang làm" có quá nhiều thẻ, nhóm nên {làm dứt điểm việc cũ|mở thêm việc mới|thêm một cột nữa}.', 'Việc mở dở nhiều thì không việc nào xong.'],
  ]);
  dien("d4", [
    ['Câu lệnh "Là hướng dẫn viên, viết 5 gạch đầu dòng về lịch đi Lăng Tự Đức cho đoàn 20 người lớn tuổi". Vai trò: {hướng dẫn viên|người lớn tuổi|Lăng Tự Đức}. Định dạng: {5 gạch đầu dòng|20 người|lịch đi}. Bối cảnh: {đoàn 20 người lớn tuổi|5 gạch đầu dòng|hướng dẫn viên}.', 'Tách được bốn phần thì biết sửa phần nào khi kết quả lệch.'],
    ['Chia bài toán lớn thành việc nhỏ là {phân rã|trừu tượng hóa|gỡ lỗi}. Bỏ chi tiết không cần để giữ điều cốt lõi là {trừu tượng hóa|phân rã|nhận dạng mẫu}. Thấy bài này giống bài đã giải là {nhận dạng mẫu|thuật toán|phân rã}.', 'Bản đồ xe buýt là ví dụ của trừu tượng hóa: bỏ nhà cửa, giữ tuyến và trạm.'],
    ['Đưa cho AI vài ví dụ để nó làm theo gọi là {few-shot|zero-shot|chunking}. Ví dụ bị lệch thì kết quả {lệch theo|tự sửa đúng}.', 'Máy theo khuôn của mẫu, kể cả khuôn không mong muốn.'],
    ['Phần chữ và nền phải chênh sáng tối đủ nhiều, gọi là độ {tương phản|căn lề|lặp lại}. Đặt các thông tin liên quan gần nhau là nguyên tắc {gần nhau|tương phản|đối xứng}.', 'Hai lỗi hay gặp nhất của tờ rơi: chữ chìm vào nền, thông tin nằm rải rác.'],
  ]);
  dien("d5", [
    ['Bạn đăng bộ ảnh áo dài. Lo bị lấy in áo bán thì thêm chữ [[NC]]. Lo bị cắt ghép thì thêm chữ [[ND]]. Muốn ai sửa cũng phải chia sẻ lại theo đúng giấy phép này thì thêm chữ [[SA]]. Hai chữ không thể đi cùng nhau là SA và {ND|BY|NC}.', 'Đã cấm chia sẻ bản sửa (ND) thì không còn bản sửa nào để đòi cùng giấy phép (SA).'],
    ['Tranh cho mọi người dùng, sửa, kể cả bán, chỉ cần ghi tên: {CC BY|CC BY-NC|CC BY-ND}. Thêm điều kiện bản sửa phải mở như bản gốc: {CC BY-SA|CC BY-ND|CC BY-NC}. Không cho bán, không cho sửa: {CC BY-NC-ND|CC BY-SA|CC0}.', 'Đi từ điều tác giả muốn đến ký hiệu.'],
    ['Quán in ảnh CC BY-NC lên thực đơn để bán hàng: {vi phạm|hợp lệ}. Học sinh in ảnh đó vào báo tường, có ghi công: {hợp lệ|vi phạm}. Công ty phát ảnh CC BY-ND nguyên vẹn, có ghi công, trong tờ quảng cáo: {hợp lệ|vi phạm}.', 'NC xét mục đích, ND xét việc sửa. ND không cấm kinh doanh.'],
    ['Trộn tác phẩm CC BY-SA với tác phẩm CC BY-NC để tạo một bản mới rồi chia sẻ: {không được|được, chọn BY-SA|được, chọn BY-NC}. Lý do: SA đòi bản mới theo BY-SA, trong khi phần kia cấm {thương mại|chỉnh sửa|ghi công}.', 'BY-SA cho phép thương mại nên không thể phủ lên phần NC.'],
    ['Tự từ bỏ quyền để ai cũng dùng tự do: [[CC0|CC 0|CC zero]]. Không ghi gì trên ảnh nghĩa là {giữ mọi quyền|thuộc phạm vi công cộng|cho dùng phi thương mại}.', 'Im lặng không phải là cho phép.'],
  ]);
  dien("d6", [
    ['Tin nhắn dọa "khóa tài khoản sau 10 phút" đánh vào {nỗi sợ|lòng tham|tính tò mò}. Tin "bạn trúng xe" đánh vào {lòng tham|nỗi sợ|sự tôn trọng cấp trên}. Tin giả làm sếp đánh vào {sự nể cấp trên|lòng tham|tính tò mò}.', 'Nhận ra cảm xúc đang bị kéo là đã có thời gian để dừng lại.'],
    ['Mật khẩu là thứ bạn {biết|có|là}. Điện thoại nhận mã là thứ bạn {có|biết|là}. Vân tay là thứ bạn {là|có|biết}. Xác thực đa yếu tố cần ít nhất {hai loại khác nhau|hai mật khẩu|ba vân tay}.', 'Hai mật khẩu vẫn chỉ là một loại.'],
    ['Trước khi đưa bảng khách hàng cho AI: thay tên bằng [[mã|mã số|ký hiệu|mã khách]], giữ bảng tra tên ở {máy của mình|khung chat|slide}, ghép lại sau khi {nhận kết quả|gửi bảng|đăng nhập}.', 'Ba bước: tìm cột nhận ra người, thay bằng mã, ráp lại trên máy mình.'],
    ['Ảnh bạn đăng là dấu chân số {chủ động|bị động}. Vị trí do ứng dụng tự ghi là dấu chân số {bị động|chủ động}.', 'Phần bị động thường nhiều hơn và ít ai để ý.'],
  ]);
  dien("d7", [
    ['Khoản 2 Điều 10 Thông tư 49. Bịa phiếu khảo sát: điểm [[c]]. Thuê người viết bài: điểm [[d]]. Không khai dùng AI khi có yêu cầu: điểm [[đ]]. Dùng AI để gian lận trong bài thi: điểm [[a]]. Chép bài không nguồn: điểm [[b]].', 'a gian lận bằng công nghệ, b sao chép và đạo văn, c sai lệch dữ liệu, d nhờ làm hộ hoặc làm thay, đ không công bố khi có yêu cầu.'],
    ['Theo Điều 10 Thông tư 49, AI là {công cụ hỗ trợ|đồng tác giả|người chịu trách nhiệm}. Người chịu trách nhiệm với bài nộp là {người học|hãng làm AI|phần mềm kiểm tra}. Quy định chi tiết trong trường do {cơ sở giáo dục|lớp trưởng|hãng làm AI} ban hành.', 'Khoản 1 về nguyên tắc, khoản 3 về trách nhiệm.'],
    ['Tỉ lệ trùng lặp đo {chữ giống nhau|mức độ gian lận|chất lượng bài}. Bài trùng 35% vì trích luật có nguồn thì {chưa phải đạo văn|chắc chắn đạo văn}. Bài trùng 1% nhưng lấy ý không ghi nguồn thì {vẫn là đạo văn|hợp lệ}.', 'Con số mở đầu câu chuyện, người đọc bài mới kết luận.'],
    ['Diễn giải đúng: đọc cho hiểu, {gấp tài liệu lại|mở song song hai cửa sổ|dán vào AI}, viết bằng lời mình, rồi {ghi nguồn|xóa bản gốc|đổi thêm từ}.', 'Vừa nhìn vừa viết thì câu chữ của người ta tự chui vào bài.'],
    ['Thông tư 49 của Bộ Giáo dục và Đào tạo ban hành năm [[2026]], có hiệu lực từ ngày {15/8/2026|30/6/2026|1/1/2027}. Ngưỡng phần trăm trùng lặp trong thông tư là {không có|20%|30%}.', 'Ký ngày 30/6/2026, hiệu lực 15/8/2026.'],
  ]);
  dien("d8", [
    ['Trong CAC, C đầu là {người nghĩ trước|máy tính trước}, A là {AI xử lý|người kiểm tra}, C cuối là {người đánh giá|AI kết luận}.', 'Kẹp máy giữa hai lần suy nghĩ của người.'],
    ['Doanh thu 12 tháng: biểu đồ {đường|tròn|phân tán}. So sánh 6 cửa hàng: biểu đồ {cột|đường|tần suất}. Giá và lượng bán của 50 món: biểu đồ {phân tán|tròn|đường}. Phân bố tuổi khách: biểu đồ {tần suất|đường|tròn}.', 'Hỏi: xu hướng, so sánh, quan hệ hay phân bố.'],
    ['Số đơn tăng từ 40 lên 60 là tăng [[50|50%]] phần trăm. Tỉ lệ trả hàng từ 4% lên 6% là tăng [[2|hai]] điểm phần trăm.', '20 chia 40 là một nửa. Hiệu hai tỉ lệ tính bằng điểm phần trăm.'],
    ['Bán kem và đuối nước cùng tăng là {tương quan|nhân quả}. Biến đứng sau cả hai là {trời nóng|giá kem|số hồ bơi}.', 'Trước khi nói "vì", tìm biến thứ ba.'],
  ]);
  dien("d9", [
    ['Google Trends đo {mức quan tâm tìm kiếm|số hàng bán ra|độ hài lòng}. Muốn biết người ta có mua không thì cần {thử bán hoặc số liệu bán|thêm từ khóa|hỏi AI}.', 'Tìm nhiều có thể vì tò mò, hoặc vì một tin xấu.'],
    ['Kiểm một con số bằng nhiều nguồn không phụ thuộc nhau gọi là đối chiếu {chéo|ngược|thầm}. Ba tờ báo cùng dẫn một thông cáo thì chỉ tính là [[1|một]] nguồn.', 'Đếm nơi con số sinh ra, không đếm nơi nhắc lại.'],
    ['Hỏi AI kèm tài liệu của mình và bắt chỉ dùng tài liệu đó gọi là {khoanh vùng nguồn|mở rộng nguồn|đổi vai}. Câu dặn "không có thì nói không có" giúp giảm {bịa|lỗi chính tả|thời gian chờ}.', 'Rồi vẫn phải mở đúng trang ra xem.'],
    ['Nghe "có lẽ 34,5%" rồi ước số thật quanh 35 là bị hiệu ứng {neo|đám đông|mới lạ}. Cách tránh: {tự ước trước khi nghe số|nghe nhiều số hơn|làm tròn số}.', 'Có ước lượng của mình trước thì khó bị kéo đi.'],
  ]);
  dien("d10", [
    ['Giá 20 nghìn, chi phí mỗi ly 12 nghìn, chi phí cố định 4 triệu mỗi tháng. Mỗi ly còn lại [[8|8 nghìn|8000|8.000]] nghìn đồng. Hòa vốn ở [[500]] ly.', '4.000 nghìn chia 8 nghìn.'],
    ['Trong đồ án: chọn khách hàng mục tiêu là việc của {nhóm|AI}. Gợi ý mười tên sản phẩm có thể giao cho {AI|khách hàng}. Kết luận nên hay không nên làm là việc của {nhóm|AI}.', 'Giao việc tạo phương án, giữ việc quyết định.'],
    ['Bán 25 nghìn, vốn 15 nghìn. Giảm giá còn 20 nghìn thì lãi mỗi phần từ 10 nghìn còn [[5|5 nghìn|năm]] nghìn, nên phải bán gấp [[2|hai|đôi]] lần mới giữ nguyên lãi gộp.', 'Giảm giá 20% mà lãi mỗi phần giảm một nửa.'],
  ]);
})();
