/* Ngân hàng câu hỏi chương 4. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi.
   Trong mỗi câu chọn đáp án, lựa chọn đầu tiên là đáp án đúng; trang tự xáo khi hiện. */
(function () {
  const { cau, loai } = CNSB;
  const V = "Vai trò", BC = "Bối cảnh", VIEC = "Việc cần làm", DD = "Định dạng";
  const thieuo = loai("c4-to", [
    [V, "Quán chè nhỏ gần trường, khách chủ yếu là sinh viên, giá 15 đến 25 nghìn. Viết lời mời dùng thử món mới. Dưới 60 chữ, giọng vui.", "Có người đọc, có việc, có độ dài, chưa cho biết AI đóng vai ai."],
    [V, "Lớp có 45 sinh viên năm nhất chưa học thống kê. Giải thích trung bình và trung vị. Một đoạn 120 chữ kèm một ví dụ tiền lương.", "Chưa nói giải thích với tư cách ai."],
    [V, "Nhóm tôi có bốn người, sáu tuần, làm đồ án về quán cà phê. Lập kế hoạch từng tuần. Trình bày thành bảng bốn cột.", "Thiếu vai, ví dụ người quản lý dự án."],
    [V, "Khách phàn nàn hàng đến trễ hai ngày, shop đã hoàn phí giao. Viết thư trả lời. Tối đa 100 chữ, nhận lỗi trước.", "Đủ ba ô còn lại."],
    [BC, "Bạn là chuyên viên truyền thông. Viết bài đăng giới thiệu sự kiện. 100 chữ, kết bằng lời mời đăng ký.", "Sự kiện nào, ở đâu, cho ai? AI sẽ tự bịa."],
    [BC, "Bạn là chuyên gia tài chính cá nhân. Lập kế hoạch chi tiêu tháng. Bảng ba cột: khoản, số tiền, ghi chú.", "Không biết thu nhập và hoàn cảnh của ai."],
    [BC, "Đóng vai người phỏng vấn tuyển dụng. Đặt câu hỏi phỏng vấn. Năm câu, từ dễ đến khó.", "Không biết tuyển vị trí gì, ứng viên thế nào."],
    [BC, "Bạn là hướng dẫn viên du lịch. Đề xuất lịch trình hai ngày. Chia theo sáng, chiều, tối.", "Đi đâu, đi với ai, ngân sách bao nhiêu?"],
    [VIEC, "Bạn là biên tập viên. Đây là bài giới thiệu quán của tôi, bạn đọc là khách du lịch lần đầu đến Huế. Dưới 80 chữ, không dùng từ sáo.", "Không nói phải viết lại, rút gọn hay góp ý."],
    [VIEC, "Bạn là chuyên viên phân tích dữ liệu. Tôi có bảng doanh thu 12 tháng của ba chi nhánh ở Huế. Trả lời bằng ba gạch đầu dòng.", "So sánh, tìm bất thường hay dự báo?"],
    [VIEC, "Bạn là trợ giảng môn kinh tế vi mô. Lớp vừa học co giãn cầu theo giá. Bảng hai cột, dùng ví dụ trà sữa.", "Soạn câu hỏi, tóm tắt hay giải thích?"],
    [VIEC, "Đóng vai khách hàng khó tính. Quán tôi bán cơm hộp cho dân văn phòng, giá 45 nghìn. Tối đa năm câu ngắn.", "Khách khó tính phải làm gì: chê, hỏi hay trả giá?"],
    [DD, "Bạn là giảng viên marketing. Sinh viên năm hai chuẩn bị thuyết trình về hành vi mua sắm trực tuyến. Gợi ý dàn ý cho bài.", "Mấy phần, mỗi phần bao lâu, trình bày kiểu gì?"],
    [DD, "Bạn là chuyên viên nhân sự. Tôi là sinh viên năm cuối ngành kế toán, chưa đi làm. Viết thư xin thực tập.", "Độ dài và giọng chưa có."],
    [DD, "Bạn là nhà báo kinh tế. Người đọc là tiểu thương chợ Đông Ba. Giải thích thanh toán bằng mã QR.", "Bao nhiêu chữ, hỏi đáp hay đoạn văn?"],
    [DD, "Bạn là người viết nội dung cho cửa hàng áo dài. Khách là du khách thuê chụp ảnh nửa ngày. Viết mô tả dịch vụ.", "Chưa có độ dài, giọng, số phương án."],
  ]);
  const OK = "Dùng được", KBY = "Sai vì không ghi nguồn", KNC = "Sai vì dùng để kiếm tiền", KND = "Sai vì đã sửa tác phẩm", KSA = "Sai vì đổi giấy phép";
  /* Bài sửa code. cham chạy sau code của sinh viên, đặt kq = [(yêu cầu, đạt hay không)] */
  const thu = (ham, ca) => `f = g.get("${ham}")
def t(*a):
    import copy
    try: return f(*copy.deepcopy(a))
    except Exception as e: return "lỗi " + type(e).__name__
kq = [${ca.map(([m, a, d]) => `(${JSON.stringify(m)}, callable(f) and not isinstance(t(${a}), str) and abs((t(${a}) or 0) - (${d})) < 0.01 and t(${a}) is not None)`).join(", ")}]`;
  const chuoi = (ham, ca) => `f = g.get("${ham}")
def t(*a):
    try: return f(*a)
    except Exception as e: return "lỗi " + type(e).__name__
kq = [${ca.map(([m, a, d]) => `(${JSON.stringify(m)}, callable(f) and t(${a}) == ${JSON.stringify(d)})`).join(", ")}]`;
  const suacode = [
    { id: "c4-sc-1", de: "<p>Yêu cầu của cửa hàng: đơn <b>từ 300.000 đồng trở lên</b> được miễn phí giao, còn lại thu 25.000 đồng. Giỏ hàng trống (0 đồng) thì phí là 0. AI viết hàm dưới đây. Tìm chỗ sai và sửa.</p>",
      code: "def phi_giao(tong):\n    if tong > 300000:\n        return 0\n    return 25000\n\nprint(phi_giao(500000))\nprint(phi_giao(100000))\n",
      cham: thu("phi_giao", [["Đơn 500.000 đồng: phí 0", "500000", 0], ["Đơn 299.999 đồng: phí 25.000", "299999", 25000], ["Đơn đúng 300.000 đồng: phí 0", "300000", 0], ["Giỏ hàng trống: phí 0", "0", 0]]),
      giai: "def phi_giao(tong):\n    if tong == 0 or tong >= 300000:\n        return 0\n    return 25000" },
    { id: "c4-sc-2", de: "<p>Hàm phải trả về <b>giá trị trung bình</b> của danh sách đơn hàng. Danh sách trống thì trả về 0. AI viết hàm dưới đây, chạy không báo lỗi nhưng kết quả sai.</p>",
      code: "def trung_binh(ds):\n    tong = 0\n    for x in ds:\n        tong = x\n    return tong / len(ds)\n\nprint(trung_binh([20, 30, 40]))   # phải ra 30\n",
      cham: thu("trung_binh", [["[20, 30, 40] ra 30", "[20, 30, 40]", 30], ["[50] ra 50", "[50]", 50], ["[10, 0, 5, 5] ra 5", "[10, 0, 5, 5]", 5], ["Danh sách trống ra 0", "[]", 0]]),
      giai: "def trung_binh(ds):\n    if len(ds) == 0:\n        return 0\n    tong = 0\n    for x in ds:\n        tong = tong + x\n    return tong / len(ds)" },
    { id: "c4-sc-3", de: "<p>Hàm trả về <b>số tiền phải trả</b> sau khi giảm 10%, nhưng <b>không giảm quá 30.000 đồng</b>. AI viết hàm dưới đây.</p>",
      code: "def phai_tra(tong):\n    giam = tong * 0.1\n    if giam < 30000:\n        giam = 30000\n    return tong - giam\n\nprint(phai_tra(200000))   # phải ra 180000\n",
      cham: thu("phai_tra", [["200.000 đồng còn 180.000", "200000", 180000], ["300.000 đồng còn 270.000", "300000", 270000], ["1.000.000 đồng còn 970.000", "1000000", 970000], ["50.000 đồng còn 45.000", "50000", 45000]]),
      giai: "def phai_tra(tong):\n    giam = tong * 0.1\n    if giam > 30000:\n        giam = 30000\n    return tong - giam" },
    { id: "c4-sc-4", de: "<p>Danh sách ghi số ngày giao của từng đơn. Hàm phải đếm số đơn giao <b>quá 3 ngày</b>. AI viết hàm dưới đây.</p>",
      code: "def dem_tre(ds):\n    dem = 0\n    for i in range(1, len(ds)):\n        if ds[i] >= 3:\n            dem = dem + 1\n    return dem\n\nprint(dem_tre([5, 2, 3, 4]))   # phải ra 2\n",
      cham: thu("dem_tre", [["[5, 2, 3, 4] ra 2", "[5, 2, 3, 4]", 2], ["[7] ra 1", "[7]", 1], ["[3, 3, 3] ra 0", "[3, 3, 3]", 0], ["Danh sách trống ra 0", "[]", 0]]),
      giai: "def dem_tre(ds):\n    dem = 0\n    for ngay in ds:\n        if ngay > 3:\n            dem = dem + 1\n    return dem" },
    { id: "c4-sc-5", de: "<p>Xếp loại đánh giá của khách: từ 4,5 trở lên là <code>Tốt</code>, từ 3 trở lên là <code>Khá</code>, còn lại <code>Kém</code>. AI viết hàm dưới đây và không khách nào được xếp Tốt.</p>",
      code: "def xep_loai(sao):\n    if sao >= 3:\n        return \"Khá\"\n    elif sao >= 4.5:\n        return \"Tốt\"\n    else:\n        return \"Kém\"\n\nprint(xep_loai(5))   # phải ra Tốt\n",
      cham: chuoi("xep_loai", [["5 sao là Tốt", "5", "Tốt"], ["4,5 sao là Tốt", "4.5", "Tốt"], ["4,4 sao là Khá", "4.4", "Khá"], ["3 sao là Khá", "3", "Khá"], ["2,9 sao là Kém", "2.9", "Kém"]]),
      giai: "def xep_loai(sao):\n    if sao >= 4.5:\n        return \"Tốt\"\n    elif sao >= 3:\n        return \"Khá\"\n    else:\n        return \"Kém\"" },
    { id: "c4-sc-6", de: "<p>Lương tuần: 40 giờ đầu trả đúng đơn giá, <b>giờ thứ 41 trở đi trả gấp rưỡi</b>. AI viết hàm dưới đây, và người làm 41 giờ bỗng lãnh cao vọt.</p>",
      code: "def luong(gio, don_gia):\n    if gio > 40:\n        return gio * don_gia * 1.5\n    return gio * don_gia\n\nprint(luong(41, 30000))   # phải ra 1245000\n",
      cham: thu("luong", [["40 giờ, 30.000 đồng: 1.200.000", "40, 30000", 1200000], ["41 giờ, 30.000 đồng: 1.245.000", "41, 30000", 1245000], ["50 giờ, 20.000 đồng: 1.100.000", "50, 20000", 1100000], ["10 giờ, 25.000 đồng: 250.000", "10, 25000", 250000]]),
      giai: "def luong(gio, don_gia):\n    if gio > 40:\n        them = gio - 40\n        return 40 * don_gia + them * don_gia * 1.5\n    return gio * don_gia" },
  ];
  const ontap = cau("c4-on", [
    ["Trong bốn bước làm nội dung, bước nào không nên giao cho AI?", ["Chịu trách nhiệm về bản cuối", "Viết vài phương án nháp", "Gợi ý mười tiêu đề", "Rà lỗi chính tả"], "Người ký tên là người chịu trách nhiệm."],
    ["Câu lệnh \"Viết bài quảng cáo cho quán\" sẽ cho kết quả gì?", ["Bài chung chung, AI tự đoán phần thiếu", "Bài viết đúng, vì AI biết quán nằm ở đâu", "Thông báo lỗi vì câu lệnh quá ngắn", "Bài giống hệt nhau ở mọi lần hỏi"], "Không có bối cảnh thì máy điền chỗ trống bằng thứ hay gặp."],
    ["Kết quả đúng ý nhưng dài gấp đôi. Sửa ô nào?", ["Định dạng", "Vai trò", "Bối cảnh", "Việc cần làm"], "Độ dài nằm ở ô định dạng."],
    ["AI viết cho người lớn tuổi mà dùng toàn tiếng lóng. Sửa ô nào trước?", ["Bối cảnh, nói rõ người đọc", "Việc cần làm, đổi sang động từ khác", "Không sửa, bấm viết lại", "Đổi sang công cụ khác"], "AI chưa biết ai đọc."],
    ["Vì sao nên sửa từng ô thay vì gõ lại cả câu lệnh?", ["Biết được thay đổi nào có tác dụng", "AI tính tiền theo số ô mà bạn đã dùng", "Câu lệnh dài sẽ bị từ chối", "Gõ lại thì AI quên tiếng Việt"], "Đổi một thứ mỗi lần, như làm thí nghiệm."],
    ["Muốn AI viết theo giọng của quán, cách nào hiệu quả nhất?", ["Dán hai, ba bài cũ làm mẫu", "Viết chữ GIỌNG RIÊNG in hoa", "Hỏi lại nhiều lần đến khi vừa ý", "Yêu cầu AI sáng tạo hết sức"], "Ví dụ mẫu nói rõ hơn tính từ."],
    ["Chữ xám nhạt trên nền trắng mắc lỗi gì?", ["Tương phản thấp", "Quá nhiều chữ", "Sai bản quyền", "Thiếu thứ bậc"], "Chữ thường cần ít nhất 4,5:1."],
    ["Tờ rơi có tiêu đề và nội dung cùng một cỡ chữ. Hậu quả?", ["Mắt không biết nhìn đâu trước", "Máy in không in được", "Vi phạm giấy phép của phông chữ", "Tốn nhiều mực in hơn"], "Thiếu thứ bậc thị giác."],
    ["Giấy phép CC BY-NC cho phép việc nào?", ["Dùng trong bài học và ghi tên tác giả", "In lên áo để bán và ghi tên tác giả", "Dùng trong bài học và không ghi nguồn", "Dùng làm quảng cáo cho cửa hàng"], "BY phải ghi nguồn, NC không kiếm tiền."],
    ["ND trong Creative Commons nghĩa là gì?", ["Không chia sẻ bản đã sửa", "Không được dùng để kiếm tiền", "Không cần ghi nguồn", "Không được tải về máy"], "No Derivatives."],
    ["Ảnh trên Google không ghi giấy phép. Hiểu thế nào?", ["Có bản quyền, muốn dùng phải xin phép", "Được dùng tự do, vì ai cũng tìm thấy ảnh", "Dùng được nếu thu nhỏ lại", "Dùng được nếu bỏ hình mờ"], "Không ghi gì không có nghĩa là cho phép."],
    ["Bạn sửa một ảnh CC BY-SA rồi đăng lên. Bản mới phải thế nào?", ["Mang cùng giấy phép BY-SA", "Để riêng tư, không ai được xem", "Đổi sang bản quyền của bạn", "Xóa tên tác giả ảnh gốc"], "Share Alike."],
    ["Ghi nguồn ảnh thế nào là đủ?", ["Tên ảnh, tác giả, đường dẫn, giấy phép", "Nguồn: Internet, truy cập tháng 5/2026", "Nguồn: Google Hình ảnh, ảnh thứ ba", "Ảnh chỉ mang tính chất minh họa"], "Người đọc phải lần về được bản gốc."],
    ["Muốn chứng minh phần đóng góp của mình khi dùng AI, nên giữ gì?", ["Các bản nháp và nhật ký chỉnh sửa", "Hóa đơn mua gói AI trả phí", "Ảnh chụp màn hình logo của công cụ AI", "Chỉ cần giữ bản cuối cùng"], "Đó là dấu vết của lựa chọn và chỉnh sửa."],
    ["Lời khai báo nào có ích cho người chấm?", ["Dùng Gemini gợi ý dàn ý, nhóm tự tìm số liệu", "Bài có sử dụng một số công nghệ hiện đại để hỗ trợ", "Nhóm cam đoan bài làm rất nghiêm túc", "Có dùng AI một chút ở vài chỗ trong bài"], "Nói rõ công cụ, việc, và phần người làm."],
    ["Mã giả dùng để làm gì?", ["Viết ra các bước trước khi viết code", "Viết code chạy nhanh hơn bản thật", "Giấu code để không cho người khác đọc được", "Kiểm tra lỗi chính tả trong code"], "Rõ bước rồi thì ngôn ngữ nào cũng viết được."],
    ["<code>if so_ly >= 10</code> khác <code>if so_ly > 10</code> ở trường hợp nào?", ["Khi mua đúng 10 ly", "Khi mua 11 ly", "Khi mua 9 ly", "Không khác gì"], "Mép của ngưỡng là chỗ hay sai nhất."],
    ["Biến <code>tong</code> đặt bằng 0 bên trong vòng lặp thay vì trước vòng lặp. Kết quả?", ["Chỉ còn giá trị của phần tử cuối", "Tổng vẫn đúng nhưng chạy chậm hơn", "Tổng bị nhân đôi", "Báo lỗi cú pháp"], "Mỗi vòng lại xóa về 0."],
    ["Nhờ AI viết code xong, việc nên làm ngay là gì?", ["Thử vài trường hợp mép và tính tay để so", "Nộp luôn, vì code chạy mà không hề báo lỗi", "Đổi tên biến cho khác bản của AI", "Xin AI cam kết rằng code đã đúng"], "Không báo lỗi chưa có nghĩa là đúng."],
    ["Code chia cho <code>len(ds)</code>. Trường hợp nào làm nó dừng?", ["Danh sách rỗng", "Danh sách có một phần tử", "Danh sách có số 0", "Danh sách rất dài"], "Chia cho 0."],
    ["Chia nhỏ bài toán \"làm ứng dụng đặt cơm\" nghĩa là gì?", ["Tách thành chọn món, tính tiền, báo bếp", "Thuê nhiều người cùng làm một việc", "Giảm số món trong thực đơn", "Viết code trên nhiều máy tính"], "Phần nhỏ thì mới nói rõ và kiểm được."],
    ["Dùng ảnh do AI tạo cảnh khách đông nghịt để quảng cáo quán vắng. Vấn đề là gì?", ["Gây hiểu lầm cho người xem", "Ảnh AI luôn có độ phân giải thấp", "Ảnh AI không in được ra giấy", "Không có vấn đề vì ảnh đẹp"], "Ảnh AI phải không khiến người ta tin điều không có thật."],
    ["Tờ rơi có 95 chữ. Cách xử lý tốt nhất?", ["Giữ điều cốt lõi, phần còn lại để sau mã QR", "Thu nhỏ cỡ chữ cho đến khi vừa hết vào khổ giấy", "Dùng năm kiểu chữ cho đỡ nhàm chán", "Bỏ hết khoảng trống giữa các dòng"], "Bớt chữ trước, chỉnh cỡ sau."],
    ["Remix hợp lệ một tác phẩm CC BY cần điều kiện nào?", ["Ghi nguồn và nói rõ đã sửa gì", "Xin phép bằng văn bản có công chứng", "Trả tiền cho tổ chức Creative Commons", "Chỉ được sửa tối đa một nửa"], "CC BY cho phép sửa, kể cả để kinh doanh."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[18] = {
    title: "Chương 4: Sáng tạo nội dung số cùng AI", V, BC, VIEC, DD, OK, KBY, KNC, KND, KSA, thieuo, suacode, ontap,
    acts: [{ id: "thieuo", n: "Trò chơi 1. Câu lệnh này thiếu ô nào?" }, { id: "poster", n: "Trò chơi 2. Cứu tờ rơi" }, { id: "giayphep", n: "Trò chơi 3. Dùng thế này có được không?" }, { id: "docma", n: "Bài tập 4. Đọc code, đoán kết quả" }, { id: "suacode", n: "Bài tập 5. Sửa code AI viết sai" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: Object.assign({ "gp-ok": "Giấy phép: trường hợp dùng được", "gp-by": "Giấy phép: thiếu ghi nguồn", "gp-nc": "Giấy phép: dùng NC để kiếm tiền", "gp-nd": "Giấy phép: sửa tác phẩm ND", "gp-sa": "Giấy phép: SA mà đổi giấy phép", "pt-1": "Cứu tờ rơi 1", "pt-2": "Cứu tờ rơi 2", "pt-3": "Cứu tờ rơi 3",
      "dm-if": "Đọc code: số lần vào nhánh if", "dm-hai": "Đọc code: giá trị sau vòng thứ hai", "dm-cuoi": "Đọc code: kết quả cuối", "dm-doi": "Đọc code: đổi >= thành >" },
      ...["phí giao", "trung bình", "giảm tối đa", "đếm đơn trễ", "xếp loại", "lương tăng ca"].map((t, i) => Object.fromEntries([1, 2, 3, 4, 5].map((k) => [`c4-sc-${i + 1}-${k}`, `Sửa code ${t}: yêu cầu ${k}`])))),
  };
})();
