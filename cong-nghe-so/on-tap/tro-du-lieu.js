/* Dữ liệu các trò chơi ôn thi: nhận định đúng sai, ca liêm chính, cặp nối, tuần của nhóm đồ án. Trang quản trị cũng nạp để hiện đề bài.
   Chỉ thêm mục mới ở CUỐI mỗi mảng. */
(function () {
  const N = KPDL[29];
  /* [đúng?, nhận định, giải thích] */
  N.ds = [
    [0, 'Hội từ thiện dùng ảnh CC BY-NC để in áo bán gây quỹ thì chắc chắn hợp lệ.', 'NC xét cách dùng, không xét ai dùng.'],
    [1, 'Ảnh CC BY-ND được phép in lên sách bán ra nếu giữ nguyên vẹn và ghi công.', 'ND cấm chia sẻ bản sửa, không cấm kinh doanh.'],
    [0, 'Bài có tỉ lệ trùng lặp 0% thì không thể là đạo văn.', 'Lấy ý hoặc dịch bài người khác mà giấu nguồn vẫn là đạo văn.'],
    [0, 'Thông tư 49 cấm sinh viên dùng AI để học.', 'Thông tư coi AI là công cụ hỗ trợ, cấm gian lận.'],
    [1, 'Theo Thông tư 49, người viết bài thuê cũng vi phạm như người nhờ viết.', 'Điểm d gồm nhờ người khác và làm thay.'],
    [0, 'Thông tư 49 quy định trùng lặp trên 20% là đạo văn.', 'Không có ngưỡng phần trăm nào trong thông tư.'],
    [0, 'Đã khai báo dùng AI thì số liệu sai do AI đưa ra không còn là lỗi của mình.', 'Khai báo không thay cho kiểm chứng.'],
    [1, 'Dữ liệu một nhóm khác thu thập là thứ cấp với bạn, kể cả khi họ mới làm tuần trước.', 'Sơ cấp hay thứ cấp tùy ai thu thập, không tùy mới hay cũ.'],
    [0, 'Thư mục đồng bộ với Drive chính là bản sao lưu.', 'Xóa nhầm ở máy là mất luôn trên Drive.'],
    [0, 'Ba bài báo cùng dẫn một thông cáo là ba nguồn độc lập.', 'Cả ba về cùng một chỗ, chỉ tính là một.'],
    [1, 'Tỉ lệ từ 10% lên 15% là tăng 5 điểm phần trăm và cũng là tăng 50%.', 'Hai cách nói, một so hiệu, một so với mức cũ.'],
    [0, 'Mô hình đúng 99% thì luôn dùng được.', 'Nếu thứ cần tìm chỉ chiếm 1% thì đoán "không có" cũng đúng 99%.'],
    [0, 'Bật cửa sổ ẩn danh thì dữ liệu gõ vào chatbot không được gửi đi.', 'Ẩn danh chỉ không lưu lịch sử trên máy bạn.'],
    [1, 'Bỏ cột họ tên rồi mà vẫn có thể nhận ra một người từ ngành, quê, năm sinh.', 'Ghép vài cột có thể chỉ còn một người khớp.'],
    [0, 'Hai mật khẩu khác nhau cho một tài khoản là xác thực hai yếu tố.', 'Cả hai đều là thứ bạn biết, vẫn một loại.'],
    [1, 'Dịch một bài CC BY-ND rồi đăng công khai là không được phép.', 'Bản dịch là tác phẩm phái sinh.'],
    [0, 'Ảnh không ghi giấy phép gì thì được dùng tự do.', 'Không ghi gì nghĩa là giữ mọi quyền.'],
    [1, 'Bản sửa từ tác phẩm CC BY-SA vẫn được phép đem bán.', 'SA đòi cùng giấy phép, không cấm bán.'],
    [0, 'Có thể gắn thêm NC vào bản sửa của tranh CC BY-SA để không ai bán được.', 'SA đòi giữ đúng giấy phép, thêm điều kiện là sai.'],
    [0, 'Tác giả đổi giấy phép thì người đã dùng bản CC BY trước đó phải gỡ xuống.', 'Giấy phép CC đã cấp thì không thu hồi được.'],
    [1, 'AI trả lời trôi chảy và AI trả lời đúng là hai chuyện khác nhau.', 'Nó được luyện để viết ra chữ hợp lý.'],
    [0, 'Thêm câu "hãy trả lời chính xác 100%" làm AI hết bịa.', 'Chỉ đổi giọng văn, không đổi cách nó tạo ra con số.'],
    [0, 'Hỏi AI "có chắc không" là một cách kiểm chứng.', 'Nó vẫn đoán chữ như lần trước, và hay chiều người hỏi.'],
    [1, 'Google Trends tăng chưa chứng minh được là hàng bán chạy.', 'Tìm nhiều không phải là mua nhiều.'],
    [0, 'Hai đường trên biểu đồ cùng đi lên thì cái này gây ra cái kia.', 'Có thể cả hai cùng do một nguyên nhân thứ ba.'],
    [1, 'Biểu đồ cột cắt trục làm chênh lệch trông lớn hơn thật.', 'Độ cao cột là thông điệp, trục phải bắt đầu từ 0.'],
    [0, 'Giá trị ngoại lệ thì phải xóa trước khi phân tích.', 'Có thể là đơn hàng lớn có thật. Hỏi trước đã.'],
    [1, 'Giảm giá 20% có thể làm lãi mỗi món giảm một nửa.', 'Bán 25 vốn 15: giảm còn 20 thì lãi từ 10 còn 5.'],
    [0, 'Bcc và Cc như nhau, chỉ khác tên.', 'Bcc giấu địa chỉ người nhận với nhau.'],
    [0, 'Quyền "Người nhận xét" cho phép sửa thẳng vào bài.', 'Chỉ để lại góp ý.'],
    [1, 'Thẻ việc có hai người cùng chịu trách nhiệm thì dễ không ai làm.', 'Mỗi việc cần đúng một người chịu trách nhiệm.'],
    [1, 'Gọi có hình thấy đúng mặt sếp vẫn chưa đủ để chuyển tiền.', 'Mặt và giọng đều giả được. Gọi lại số đã lưu.'],
    [0, 'Đổi tên tệp ảnh AI thành "ảnh tư liệu" là đủ để đăng bài lịch sử.', 'Phải ghi rõ ảnh do AI tạo.'],
    [0, 'Ngưỡng cấm "không khai báo dùng AI" ở điểm đ áp dụng cả khi không có yêu cầu công bố.', 'Điểm đ ghi rõ: khi có yêu cầu.'],
    [1, 'Nộp lại bài cũ của chính mình cho môn khác mà không nói là tự đạo văn.', 'Người chấm tưởng đó là công sức mới.'],
    [0, 'AI chấm bài thì giảng viên không cần chịu trách nhiệm về điểm.', 'Thông tư 49: AI hỗ trợ, không thay vai trò, trách nhiệm của giảng viên.'],
    [1, 'Câu "không có trong tài liệu thì nói không có" giúp giảm bịa khi hỏi NotebookLM.', 'Nó mở lối cho máy nhận là không biết.'],
    [0, 'Đã khoanh vùng nguồn thì không cần mở trang ra xem lại.', 'Nó có thể trích đúng trang mà nhầm năm, nhầm đơn vị.'],
    [0, 'Mọi khoản chi của quán đều tăng theo số ly bán ra.', 'Tiền thuê, lương tháng là chi phí cố định.'],
    [1, 'Bộ lọc xóa cột "giới tính" vẫn có thể phân biệt nam nữ.', 'Các cột khác như môn thể thao, trường học có thể tiết lộ.'],
    [0, 'Dữ liệu huấn luyện càng nhiều thì càng công bằng.', 'Nhiều mà lệch thì học được cái lệch kỹ hơn.'],
    [1, 'Việc đã viết được thành quy tắc rõ ràng thì chưa cần tới học máy.', 'Tính tiền điện theo bậc thì cứ lập trình.'],
    [0, 'Dùng ảnh CC BY cho quảng cáo thì phải trả tiền cho tác giả.', 'CC BY cho dùng thương mại, chỉ cần ghi công.'],
    [0, 'Ghi "Nguồn: Internet" là đủ ghi công cho ảnh CC BY.', 'Cần tên tác giả, giấy phép, đường dẫn.'],
    [1, 'Trích nguyên văn điều luật trong ngoặc kép, có nguồn, dù bị tô đỏ vẫn hợp lệ.', 'Phần mềm chỉ đo chữ giống nhau.'],
    [0, 'Khảo sát 20 bạn cùng lớp đủ để nói về sinh viên cả nước.', 'Mẫu nhỏ và cùng một chỗ, chỉ nói được về nhóm đó.'],
    [1, 'Số thật nhưng sai năm vẫn là số sai trong bài của bạn.', 'Đúng nguồn, sai phạm vi.'],
    [0, 'Chữ "phi lợi nhuận" trong tên tổ chức làm mọi cách dùng thành phi thương mại.', 'Xét chính việc dùng đó nhằm mục đích gì.'],
  ].map((r, i) => ({ id: `ds-${i + 1}`, a: !!r[0], q: r[1], why: r[2] }));

  /* v: điểm a, b, c, d, đ của khoản 2 Điều 10 hoặc "ok"; ct: chi tiết quyết định, ý đầu là đúng */
  N.lcq = [
    ['a', 'Phòng thi cấm thiết bị. Khoa đeo kính thông minh, kính đọc đề và hiện lời giải của AI.', ['Dùng AI trong bài thi cấm', 'Khoa đeo một loại kính rất đắt tiền', 'Lời giải của AI có thể sai'], 'Dùng công nghệ để gian lận trong kiểm tra.'],
    ['a', 'Bài kiểm tra trực tuyến yêu cầu tự làm. Ngân mở thêm một trình duyệt, dán từng câu cho AI rồi chép đáp án.', ['Đề yêu cầu tự làm bài', 'Ngân dùng hai trình duyệt', 'Bài làm trực tuyến'], 'Công cụ AI được dùng để qua mặt việc đánh giá.'],
    ['b', 'Dũng dịch một bài tiếng Anh sang tiếng Việt, nộp như bài mình viết. Phần mềm báo trùng 0%.', ['Lấy bài người khác, giấu nguồn', 'Phần mềm báo tỉ lệ trùng lặp là 0%', 'Bài gốc được viết bằng tiếng Anh'], 'Đạo văn xét nguồn gốc của ý, không xét ngôn ngữ.'],
    ['b', 'Yến lấy bảng phân tích trong khóa luận của khóa trước, đổi màu và tên bảng, không dẫn nguồn.', ['Dùng kết quả của người khác, không ghi', 'Bảng đã được đổi màu và đổi cả tên bảng', 'Khóa luận là của khóa trước để lại'], 'Sao chép sản phẩm học thuật của người khác.'],
    ['c', 'Nhóm phỏng vấn được 9 chủ quán, báo cáo viết "30 chủ quán" cho thuyết phục.', ['Con số khác với việc đã làm', 'Chủ quán là người ngoài trường', 'Nhóm phỏng vấn chứ không phát phiếu'], 'Làm sai lệch dữ liệu nghiên cứu.'],
    ['c', 'Tâm nhờ AI viết thêm 60 phiếu khảo sát "giống người thật" để đủ mẫu, có ghi trong phụ lục.', ['Phiếu không do ai trả lời', 'Phụ lục có ghi rõ việc này', 'Mẫu ban đầu chưa đủ số lượng'], 'Ghi chú không biến phiếu bịa thành phiếu thật.'],
    ['d', 'Hải trả 500 nghìn cho một anh khóa trên viết tiểu luận. Anh này tự viết, không dùng AI.', ['Người khác làm thay', 'Số tiền là 500 nghìn', 'Không dùng AI'], 'Nhờ làm hộ là vi phạm dù có dùng công nghệ hay không.'],
    ['d', 'Oanh đăng nhập tài khoản của bạn cùng phòng và làm giúp bài kiểm tra trực tuyến vì bạn ốm.', ['Làm thay cho người khác', 'Bạn cùng phòng bị ốm thật', 'Hai người ở cùng một phòng'], 'Người làm thay cũng vi phạm. Bạn ốm thì xin hoãn thi.'],
    ['đ', 'Đề cương ghi: "Phải công bố nếu dùng AI". Quý dùng AI dựng dàn bài, thầy hỏi thì nói tự làm hết.', ['Có yêu cầu mà không công bố', 'Quý dùng AI để dựng dàn bài', 'Thầy phải hỏi trực tiếp Quý'], 'Dùng để dựng dàn bài có thể được phép. Sai ở chỗ không công bố khi có yêu cầu.'],
    ['đ', 'Học phần yêu cầu khai đủ phạm vi dùng AI. Thu khai "chỉ sửa chính tả", thực ra AI viết cả phần kết luận.', ['Khai không đủ phạm vi', 'AI có sửa cả lỗi chính tả', 'Phần kết luận thường ngắn'], 'Khai thiếu cũng nằm trong điểm đ.'],
    ['ok', 'Trước ngày thi, Bảo nhờ AI ra 20 câu hỏi về giấy phép Creative Commons rồi tự trả lời và tra lại chỗ sai.', ['Bảo tự làm phần suy nghĩ', 'Có tới 20 câu hỏi', 'Việc xảy ra trước ngày thi'], 'AI là công cụ hỗ trợ học. Không thay ai làm bài nào.'],
    ['ok', 'Bài của Châu bị báo trùng 38%. Phần trùng là các điều luật đặt trong ngoặc kép, có số điều và tên văn bản.', ['Trích dẫn đủ nguồn', 'Tỉ lệ trùng là 38%', 'Văn bản là điều luật'], 'Trùng chữ mà ghi nhận nguồn đầy đủ thì không phải đạo văn.'],
    ['ok', 'Đề bài bắt buộc dùng AI phân tích số liệu và nộp kèm lịch sử câu lệnh. Lâm làm đúng, chỉ ra hai chỗ AI tính sai.', ['Đề bài yêu cầu dùng AI', 'AI đã tính sai hai chỗ', 'Lịch sử câu lệnh rất dài'], 'Có bài mà dùng AI là một phần yêu cầu.'],
    ['ok', 'Nhóm bỏ 5 phiếu khoanh cùng một đáp án từ đầu đến cuối, ghi rõ tiêu chí loại và số phiếu bị loại.', ['Tiêu chí loại công khai', 'Có tới 5 phiếu bị loại bỏ', 'Phiếu khoanh cùng một đáp án'], 'Làm sạch có tiêu chí và nói ra thì không phải sửa số liệu.'],
    ['c', 'Đo lượng nước tiêu thụ 7 ngày, quên ngày thứ tư. Phương điền số trung bình của hai ngày bên cạnh và ghi như số đo thật.', ['Số suy ra được ghi như số đo', 'Phương quên đo một ngày', 'Thí nghiệm kéo dài 7 ngày'], 'Ước lượng thì được, miễn là nói rõ đó là số ước lượng.'],
    ['b', 'Trang nộp bài có câu của một giáo sư, bỏ ngoặc kép, chỉ ghi tên cuốn sách ở danh mục cuối bài.', ['Chép nguyên câu, không báo trích', 'Cuốn sách có ghi trong danh mục', 'Tác giả cuốn sách là một giáo sư'], 'Người đọc không biết câu nào là của giáo sư. Cần ngoặc kép và nguồn ngay tại chỗ.'],
    ['a', 'Lớp nộp video thuyết trình. Vũ dùng AI ghép mặt mình vào video người khác nói, học phần yêu cầu tự trình bày.', ['Giả là đã tự trình bày', 'Bài nộp là một video dài', 'Người trong video nói rất tốt'], 'Công nghệ được dùng để gian lận trong đánh giá.'],
    ['ok', 'Học phần cho dùng AI sửa ngữ pháp, không yêu cầu khai. My dùng để sửa lỗi câu, và vẫn tự ghi một dòng cảm ơn công cụ.', ['Việc dùng nằm trong phạm vi cho phép', 'My có ghi một dòng cảm ơn', 'Bài viết có lỗi ngữ pháp'], 'Dùng đúng phạm vi. Tự khai khi không bị buộc là thói quen tốt.'],
    ['d', 'Ba người chung nhóm, Kiệt không làm gì, hai bạn kia ghi tên Kiệt và viết hộ phần "đóng góp cá nhân" của Kiệt.', ['Người khác làm hộ phần cá nhân', 'Nhóm có ba người', 'Kiệt có tên trong nhóm'], 'Phần cá nhân mà người khác viết là làm thay.'],
    ['đ', 'Khoa ra quy định mọi khóa luận phải kê khai AI. Nhi nghĩ "chỉ dùng để vẽ hình" nên để trống mục kê khai.', ['Quy định yêu cầu kê khai mọi việc dùng AI', 'Nhi chỉ dùng AI để vẽ hình', 'Khóa luận là bài lớn'], 'Có yêu cầu thì khai cả việc nhỏ.'],
  ].map((r, i) => ({ id: `lc-${i + 1}`, v: r[0], q: r[1], ct: r[2], why: r[3] }));

  /* Mỗi bộ: các cặp [khái niệm, [tình huống...]]; mỗi lượt lấy 4 cặp, mỗi cặp một tình huống */
  N.bo = [
    { id: "g1", ten: "Sự cố của AI", cap: [
      ['Ảo giác', ['AI dẫn một cuốn sách chưa ai từng in', 'AI cho số điện thoại của một quán không tồn tại']],
      ['Thiên kiến', ['Máy luôn vẽ giám đốc là đàn ông', 'Hệ thống chấm thấp hồ sơ từ một vùng quê']],
      ['Quá khớp', ['Đúng 99% bài cũ, sai một nửa bài mới', 'Nhớ từng khách cũ, đoán khách mới thì trật']],
      ['Dữ liệu lỗi thời', ['Dự báo khách cho năm nay bằng số trước khi có đường tránh', 'Gợi ý xe buýt theo lịch chạy đã bỏ']],
      ['Chiều người hỏi', ['Bạn nói "sai rồi", nó đổi ý dù ban đầu đúng', 'Hỏi "ý tưởng này tuyệt nhỉ?", nó khen ngay']],
    ] },
    { id: "g2", ten: "Kiểu dữ liệu và biểu đồ", cap: [
      ['Biểu đồ đường', ['Lượng khách từng tháng trong hai năm', 'Nhiệt độ mỗi giờ trong ngày']],
      ['Biểu đồ cột', ['Doanh thu của bảy cửa hàng', 'Số sinh viên của năm khoa']],
      ['Biểu đồ phân tán', ['Diện tích phòng và giá thuê của 60 phòng', 'Số giờ ngủ và điểm thi của 40 bạn']],
      ['Biểu đồ tần suất', ['Phần lớn khách chi bao nhiêu mỗi lần', 'Tuổi của 500 du khách dồn ở đâu']],
      ['Biểu đồ tròn', ['Ba hình thức thanh toán chia nhau 100% số đơn', 'Tỉ lệ khách đến bằng hai loại xe']],
    ] },
    { id: "g3", ten: "Bẫy tâm lý của kẻ lừa đảo", cap: [
      ['Sợ hãi', ['"Tài khoản của bạn dính vụ rửa tiền"', '"Con chị đang cấp cứu, chuyển viện phí ngay"']],
      ['Lòng tham', ['"Nạp 1 triệu, cuối ngày nhận 1,8 triệu"', '"Bạn trúng một chiếc xe máy"']],
      ['Uy quyền', ['"Tôi là hiệu trưởng, em gửi gấp danh sách"', '"Công an phường yêu cầu cài ứng dụng"']],
      ['Tò mò', ['"Xem ai đã lén vào trang của bạn"', '"Có ảnh của bạn trong này, bấm xem"']],
      ['Khan hiếm', ['"Còn đúng 2 suất học bổng trong 5 phút"', '"Vé cuối cùng, chuyển cọc giữ chỗ ngay"']],
    ] },
    { id: "g4", ten: "Chọn giấy phép theo mong muốn", cap: [
      ['CC BY', ['Dùng, sửa, bán đều được, chỉ cần nêu tên tôi', 'Muốn công ty lẫn trường học dùng, chỉ xin ghi tên']],
      ['CC BY-SA', ['Ai sửa thì bản sửa cũng phải mở như bản của tôi', 'Cho bán, nhưng không ai được khóa bản cải tiến lại']],
      ['CC BY-ND', ['Được phát lại, kể cả để kinh doanh, nhưng giữ nguyên vẹn', 'Bài phát biểu này đừng ai cắt xén, in bán thì được']],
      ['CC BY-NC', ['Sửa thoải mái, nhưng đừng kiếm tiền từ nó', 'Thầy cô cứ chỉnh để dạy, doanh nghiệp thì hỏi tôi']],
      ['CC0', ['Tôi không giữ quyền gì, khỏi cần nêu tên', 'Số liệu này dùng sao cũng được, không ràng buộc']],
    ] },
    { id: "g5", ten: "Tư duy tính toán", cap: [
      ['Phân rã', ['Chia việc tổ chức hội thảo thành khách mời, phòng, truyền thông', 'Tách trò chơi thành: vẽ hình, tính điểm, lưu kết quả']],
      ['Nhận dạng mẫu', ['Thấy tiền nước cũng tính theo bậc như tiền điện', 'Nhận ra tuần nào có lễ cũng thiếu người']],
      ['Trừu tượng hóa', ['Sơ đồ xe buýt chỉ giữ tuyến và trạm', 'Chỉ giữ giá, số lượng, ngày, bỏ màu bao bì']],
      ['Thuật toán', ['Viết từng bước pha trà để ai làm cũng ra vị giống nhau', 'Ghi quy trình: kiểm thẻ, quét mã, trao quà']],
      ['Gỡ lỗi', ['Chạy thử từng dòng để tìm chỗ tính sai tiền thừa', 'Đổi một dữ kiện mỗi lần xem kết quả sai từ đâu']],
    ] },
    { id: "g6", ten: "Kiểm chứng và đọc số", cap: [
      ['Hiệu ứng neo', ['Nghe "1 triệu" xong thấy 700 nghìn là rẻ', 'AI nói 34%, mình cũng đoán quanh 34%']],
      ['Tương quan giả', ['Bán kem và đuối nước cùng tăng mùa hè', 'Nhà có nhiều sách thì con học giỏi, nên mua sách trang trí']],
      ['Mẫu lệch', ['Hỏi khách đang ngồi trong quán xem quán có ngon không', 'Khảo sát thói quen dùng mạng bằng phiếu trên mạng']],
      ['Độ chính xác giả', ['"Thị phần 23,74%" nhưng không ai biết từ đâu', 'Dự báo khách tháng sau đúng 1.284,6 người']],
      ['Một nguồn nhân ba', ['Ba tờ báo cùng chép một thông cáo', 'Năm bài đăng đều dẫn về cùng một blog']],
    ] },
  ];
  N.boMuc = N.bo.flatMap((b) => b.cap.map((c, i) => ({ id: `${b.id}-${i + 1}`, q: `${b.ten}: ${c[0]}` })));

  /* Tuần của nhóm đồ án. Mỗi ngày có vài tình huống, mỗi lượt rút một.
     Lựa chọn: [chữ, điểm 0..1, [uy tín, thời gian, an toàn dữ liệu], điều xảy ra] */
  N.tuan = [
    ['Thứ Hai: chọn đề tài', [
      ['Quán bánh bèo của cô Hoa vắng khách từ khi đường sửa. Nhóm muốn giúp. Bắt đầu từ đâu?', [
        ['Ngồi ở quán hai buổi, đếm khách và hỏi vì sao họ ghé', 1, [15, -10, 0], 'Nhóm phát hiện khách cũ vẫn đến, khách đi đường mới là phần đã mất.'],
        ['Quyết luôn: làm ứng dụng đặt món cho quán', 0, [-15, -10, 0], 'Hai hôm sau mới biết khách của cô phần lớn trên 50 tuổi và không đặt qua mạng.'],
        ['Hỏi AI "vì sao quán ăn vắng khách" rồi lấy lý do đầu tiên', 0.3, [-10, 5, 0], 'AI nói "thiếu hiện diện số". Không ai trong nhóm biết điều đó có đúng với quán cô Hoa không.']]],
      ['Nhóm có ba ý tưởng đề tài, ai cũng bảo vệ ý của mình, còn một giờ là phải chốt.', [
        ['Đặt ba tiêu chí rồi chấm từng ý', 1, [10, 5, 0], 'Hai ý rớt vì không có dữ liệu. Mọi người đồng ý vì thấy lý do.'],
        ['Bốc thăm một lần cho công bằng với cả nhóm', 0.3, [-5, 10, 0], 'Nhanh, nhưng trúng đề tài không có dữ liệu, đến thứ Tư phải đổi.'],
        ['Để AI chọn giúp', 0.2, [-10, 5, 0], 'AI chọn ý nghe hay nhất. Giảng viên hỏi vì sao chọn, không ai trả lời được.']]],
    ]],
    ['Thứ Ba: lấy dữ liệu', [
      ['Cô Hoa đưa sổ ghi nợ có họ tên, số điện thoại, số tiền của 120 khách quen. Nhóm muốn AI phân tích.', [
        ['Thay tên bằng mã, bỏ số điện thoại rồi mới tải', 1, [10, -5, 10], 'Phân tích vẫn đủ vì chỉ cần số tiền và ngày.'],
        ['Tải cả sổ lên ngay, vì quán nhỏ thì chắc không ai để ý tới', 0, [-15, 10, -50], 'Tên và khoản nợ của 120 người hàng xóm giờ nằm trên máy chủ của người khác.'],
        ['Chỉ xóa cột tên rồi tải lên', 0.3, [-5, 5, -30], 'Số điện thoại chỉ ra một người còn chắc hơn cả tên.']]],
      ['Khảo sát được 41 phiếu, kế hoạch là 100. Mai phải có kết quả.', [
        ['Viết đúng 41 phiếu, nêu hạn chế', 1, [15, 5, 0], 'Giảng viên hỏi về cỡ mẫu, nhóm trả lời được ngay.'],
        ['Nhờ AI tạo 59 phiếu còn thiếu', 0, [-40, 10, 0], 'Đây là làm sai lệch dữ liệu, điểm c khoản 2 Điều 10 Thông tư 49.'],
        ['Nhân đôi phiếu cũ cho gần 100', 0, [-40, 5, 0], 'Dữ liệu trùng từng dòng, mở tệp là thấy.']]],
    ]],
    ['Thứ Tư: phân tích', [
      ['Trong bảng bán hàng có một đơn 18 triệu, các đơn khác dưới 200 nghìn.', [
        ['Hỏi cô Hoa xem ngày đó có gì', 1, [10, -5, 0], 'Đó là đơn đặt cỗ cho một đám cưới. Nhóm thấy ra một hướng kinh doanh mới.'],
        ['Xóa dòng đó cho biểu đồ đẹp', 0.2, [-10, 5, 0], 'Nhóm vừa xóa mất khách hàng lớn nhất của quán.'],
        ['Để nguyên và báo "đơn trung bình 420 nghìn"', 0.3, [-10, 0, 0], 'Một đơn kéo trung bình lên gấp ba. Cô Hoa nói: "Làm gì có ai ăn 420 nghìn".']]],
      ['AI viết: "Mưa làm khách giảm 34,7%". Không thấy nó nêu tính từ đâu.', [
        ['Tự lọc ngày mưa, ngày nắng rồi tính lại', 1, [15, -10, 0], 'Tính ra giảm khoảng 20%, và chỉ vào buổi tối. Số của nhóm có thể chỉ cho người khác xem.'],
        ['Dùng luôn, vì số lẻ như vậy chắc là máy đã tính kỹ', 0, [-20, 5, 0], 'Buổi báo cáo có người hỏi cách tính. Cả nhóm im lặng.'],
        ['Làm tròn thành "khoảng 35%" cho an toàn', 0.1, [-15, 5, 0], 'Số bịa làm tròn vẫn là số bịa.']]],
    ]],
    ['Thứ Năm: giải pháp', [
      ['AI đề nghị giảm giá 20% để kéo khách. Đĩa bánh bán 25 nghìn, vốn 17 nghìn.', [
        ['Tính lãi mỗi đĩa trước và sau khi giảm', 1, [15, -5, 0], 'Lãi từ 8 nghìn còn 3 nghìn, phải bán gần gấp ba mới bằng cũ. Nhóm đổi hướng.'],
        ['Làm theo, vì giảm giá thì chắc chắn đông', 0.1, [-15, 5, 0], 'Quán đông hơn chút và lãi ít đi. Cô Hoa không vui.'],
        ['Hỏi thêm hai AI khác, cả ba đều nói nên giảm', 0.2, [-10, -5, 0], 'Ba câu trả lời giống nhau, không câu nào biết giá vốn là 17 nghìn.']]],
      ['Nhóm cần ảnh món ăn cho tờ rơi phát ở quán. Có bốn ảnh trên mạng.', [
        ['Tự chụp món ở quán', 1, [15, -5, 0], 'Khách nhận ra đúng đĩa bánh cô Hoa làm, và không phải xin phép ai.'],
        ['Lấy ảnh CC BY-NC, ghi tên tác giả đầy đủ', 0.2, [-15, 5, 0], 'Tờ rơi bán hàng là mục đích thương mại, ghi tên không gỡ được chữ NC.'],
        ['Lấy ảnh đẹp nhất trên Google', 0, [-20, 10, 0], 'Không ghi giấy phép là giữ mọi quyền. Tác giả nhắn hỏi sau ba ngày.']]],
    ]],
    ['Thứ Sáu: viết báo cáo', [
      ['Học phần yêu cầu khai báo dùng AI. Nhóm đã nhờ AI dựng dàn bài và sửa câu.', [
        ['Khai công cụ, phần đã nhờ, cách kiểm lại', 1, [20, -5, 0], 'Người chấm biết rõ phần nào là của nhóm.'],
        ['Không khai, vì dàn bài với sửa câu chỉ là việc lặt vặt', 0, [-25, 5, 0], 'Có yêu cầu mà không công bố: điểm đ khoản 2 Điều 10.'],
        ['Khai "có dùng AI" cho gọn', 0.4, [-5, 5, 0], 'Giảng viên hỏi lại: dùng gì, ở đâu, ai kiểm?']]],
      ['AI gợi ý năm tài liệu tham khảo rất hợp đề tài. Tìm thì hai bài không thấy ở đâu.', [
        ['Bỏ hai bài đó, đọc ba bài còn lại', 1, [15, -10, 0], 'Ba nguồn thật và đọc rồi hơn năm nguồn để trang trí.'],
        ['Giữ cả năm, chắc hai bài kia nằm sau tường phí', 0, [-30, 5, 0], 'Người phản biện tra DOI ngay tại buổi báo cáo.'],
        ['Dẫn ba bài tìm thấy mà không cần mở ra', 0.3, [-15, 5, 0], 'Một trong ba bài nói ngược với điều nhóm viết.']]],
    ]],
    ['Thứ Bảy: sự cố', [
      ['Tối thứ Bảy, máy của Tín hỏng ổ cứng. Cả bài nằm ở đó, trước đó nhóm có một phút để chọn cách lưu. Nhóm đã làm gì từ đầu tuần?', [
        ['Tệp chung trên mạng, mỗi tối tải một bản về ổ khác', 1, [10, 15, 5], 'Mở bản tối qua, mất đúng nửa ngày làm.'],
        ['Tín giữ bản duy nhất cho khỏi loạn', 0, [-20, -40, 0], 'Cả nhóm viết lại từ đầu trong đêm.'],
        ['Chép ba bản vào ba thư mục trên máy Tín', 0.1, [-15, -35, 0], 'Ba bản cùng nằm trên một ổ cứng đã hỏng.']]],
      ['Nhóm chat có tin: "Thầy đây, máy thầy hỏng, em gửi tệp bài và mã đăng nhập cho thầy qua link này".', [
        ['Gọi vào số thầy đã cho đầu học kỳ', 1, [5, -5, 10], 'Thầy không nhắn gì cả. Nhóm báo cho lớp cùng biết.'],
        ['Bấm link xem thử là gì đã', 0.1, [-5, -10, -30], 'Trang giống hệt cổng trường. Hiền suýt gõ mật khẩu.'],
        ['Gửi, vì ảnh đại diện đúng là thầy', 0, [-20, -20, -45], 'Ảnh đại diện ai cũng chép được. Tài khoản của nhóm trưởng bị chiếm.']]],
    ]],
    ['Chủ nhật: tập báo cáo', [
      ['Tập thử, bạn đóng vai hội đồng hỏi: "Nhóm khảo sát 41 người ở một quán, sao kết luận cho cả Huế?"', [
        ['Nhận là chưa kết luận được, sửa câu và nêu cách làm tiếp', 1, [20, -5, 0], 'Sửa một câu trên slide mà cả bài vững hơn.'],
        ['Trả lời: "Vì AI phân tích như vậy"', 0, [-25, 0, 0], 'Câu này nói rằng nhóm không hiểu bài của chính mình.'],
        ['Bỏ slide khảo sát để khỏi bị hỏi', 0.2, [-15, 5, 0], 'Kết luận giờ chẳng dựa vào đâu.']]],
      ['Còn một buổi. Slide có 34 trang cho 10 phút.', [
        ['Giữ vấn đề, bằng chứng, giải pháp, còn lại chuyển phụ lục', 1, [15, 5, 0], 'Còn 9 trang, nói vừa đủ và có giờ trả lời câu hỏi.'],
        ['Nói nhanh gấp đôi', 0.1, [-15, 0, 0], 'Hết giờ ở trang 19, chưa tới giải pháp.'],
        ['Nhờ AI rút xuống 10 trang, không xem lại', 0.3, [-10, 10, 0], 'AI bỏ mất trang tính hòa vốn, đúng trang hội đồng muốn xem.']]],
    ]],
  ];
  N.tuanMuc = N.tuan.flatMap((n, i) => n[1].map((t, j) => ({ id: `t${i + 1}-${j + 1}`, q: `${n[0]}. ${t[0]}` })));
})();
