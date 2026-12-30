/* Ngân hàng câu hỏi chương 2. Thêm câu mới ở CUỐI mỗi mảng. Lựa chọn đầu tiên là đáp án đúng, trang tự xáo khi hiện. */
(function () {
  const cau = (t, ds) => ds.map((r, i) => ({ id: `${t}-${i + 1}`, q: r[0], o: r[1], a: r[1][0], why: r[2] }));
  const chon = cau("v2-ch", [
    ["So doanh thu tháng 6 của 5 cửa hàng.", ["Cột", "Đường", "Phân tán", "Histogram"], "So độ lớn giữa vài nhóm thì dùng cột."],
    ["So số khách của 18 điểm du lịch, tên điểm khá dài.", ["Thanh ngang", "Tròn", "Đường", "Mật độ"], "Thanh ngang có chỗ cho tên dài và xếp được nhiều nhóm."],
    ["Theo dõi lượt khách từng tháng trong ba năm.", ["Đường", "Tròn", "Hộp", "Cột chồng 100%"], "Trục ngang là thời gian, cần thấy lên xuống liên tục."],
    ["Xem giá vé máy bay có liên quan đến số ngày đặt trước hay không.", ["Phân tán", "Cột", "Tròn", "Vùng"], "Hai biến số thì dùng phân tán."],
    ["Xem điểm thi của 300 sinh viên phân bố ra sao.", ["Histogram", "Tròn", "Đường", "Bong bóng"], "Một biến số, nhiều quan sát thì xem phân phối."],
    ["Cho biết ngân sách chia thành ba khoản theo tỉ lệ nào.", ["Tròn", "Phân tán", "Histogram", "Hộp"], "Ba phần hợp thành một tổng, biểu đồ tròn đọc được."],
    ["So điểm trung vị và mức phân tán của 6 lớp trên một hình.", ["Hộp", "Tròn", "Vùng", "Đường"], "Biểu đồ hộp cho thấy trung vị, tứ phân vị và ngoại lệ của từng lớp."],
    ["Tìm khung giờ và ngày đông khách nhất trong tuần.", ["Bản đồ nhiệt", "Tròn", "Phân tán", "Histogram"], "Bảng thứ nhân giờ đọc nhanh bằng độ đậm của màu."],
    ["Biểu diễn GDP, tuổi thọ và dân số của các nước trên cùng một hình.", ["Bong bóng", "Đường", "Cột", "Histogram"], "Ba biến số: hai trục và kích thước."],
    ["Xem tổng doanh thu qua các tháng và phần đóng góp của ba nhóm hàng.", ["Vùng chồng", "Phân tán", "Hộp", "Histogram"], "Vùng chồng cho thấy tổng và từng phần theo thời gian."],
    ["So cơ cấu nhóm hàng (tỉ lệ %) giữa 5 cửa hàng.", ["Cột chồng 100%", "Đường", "Histogram", "Phân tán"], "Mỗi cột đều cao 100% nên so được tỉ lệ giữa các cửa hàng."],
    ["Vẽ phân bố thu nhập của hai tỉnh đè lên nhau để so hình dạng.", ["Mật độ", "Tròn", "Cột", "Bản đồ nhiệt"], "Đường mật độ mượt nên đặt chồng nhiều nhóm vẫn đọc được."],
    ["Cơ cấu ngân sách ba khoản, có ghi tổng số tiền ở giữa hình.", ["Vòng", "Phân tán", "Hộp", "Vùng chồng"], "Biểu đồ vòng có khoảng trống ở giữa để ghi tổng."],
    ["Xem nhiệt độ từng giờ trong ngày 1 tháng 8.", ["Đường", "Tròn", "Histogram", "Bong bóng"], "Nhiệt độ thay đổi liên tục theo giờ."],
    ["Tìm sinh viên học nhiều giờ mà điểm vẫn thấp.", ["Phân tán", "Cột", "Đường", "Tròn"], "Điểm nằm lệch khỏi đám đông trên biểu đồ phân tán."],
    ["So số sinh viên nam và nữ ở từng khoa, đứng cạnh nhau.", ["Cột nhóm", "Đường", "Histogram", "Vùng chồng"], "Hai cột cạnh nhau trong mỗi khoa giúp so trực tiếp."],
    ["Kiểm tra tuổi khách hàng có hai đỉnh hay không.", ["Histogram", "Hộp", "Tròn", "Đường"], "Biểu đồ hộp che mất số đỉnh, histogram thì không."],
    ["Xem mức tương quan giữa từng cặp trong 8 biến số.", ["Bản đồ nhiệt", "Tròn", "Đường", "Cột chồng 100%"], "Ma trận tương quan 8 x 8 đọc nhanh bằng màu."],
    ["Xếp hạng 10 món bán chạy nhất.", ["Thanh ngang giảm dần", "Tròn 10 phần", "Đường", "Hộp"], "Xếp giảm dần là thấy thứ hạng ngay."],
    ["Theo dõi lãi suất giữ nguyên rồi nhảy sang mức mới vài lần mỗi năm.", ["Đường bậc thang", "Đường cong (spline)", "Tròn", "Phân tán"], "Giá trị giữ nguyên giữa hai lần đổi nên phải nối theo bậc. Đường cong sẽ vẽ ra những mức không có thật."],
  ]);
  const ontap = cau("v2-ot", [
    ["Biểu đồ cột mã hóa số liệu bằng gì?", ["Chiều dài của cột", "Góc của cột", "Màu của cột", "Bề rộng của cột"], "Vì vậy trục phải bắt đầu từ 0."],
    ["Histogram khác biểu đồ cột ở điểm nào?", ["Trục ngang là các khoảng của một biến số", "Trục dọc luôn phải ghi bằng phần trăm", "Các cột phải khác màu nhau", "Chỉ vẽ được dưới 10 cột"], "Biểu đồ cột có trục ngang là các nhóm rời, histogram là các khoảng liên tiếp."],
    ["Tăng số khoảng chia của histogram lên quá lớn thì sao?", ["Hình lởm chởm, khó thấy dạng chung", "Một phần dữ liệu bị bỏ khỏi hình", "Trung bình thay đổi", "Các cột cao bằng nhau"], "Mỗi khoảng chỉ còn vài quan sát nên dao động ngẫu nhiên lấn át."],
    ["Đường ở giữa hộp trong box plot là gì?", ["Trung vị", "Trung bình", "Giá trị lớn nhất", "Độ lệch chuẩn"], "Một nửa số quan sát nằm dưới đường này."],
    ["Khoảng tứ phân vị (IQR) bằng gì?", ["Q3 trừ Q1", "Lớn nhất trừ nhỏ nhất", "Q2 trừ Q1", "Trung bình trừ trung vị"], "IQR chứa 50% số quan sát ở giữa."],
    ["Theo quy ước thường dùng, điểm nào bị coi là ngoại lệ trong box plot?", ["Cách hộp quá 1,5 lần IQR", "Lớn hơn trung bình của nhóm", "Nằm ngoài hộp", "Nhỏ hơn Q1"], "Ranh giới là Q1 − 1,5 IQR và Q3 + 1,5 IQR."],
    ["Hệ số tương quan r = −0,9 nghĩa là gì?", ["Quan hệ tuyến tính nghịch, rất chặt", "Quan hệ tuyến tính thuận, rất chặt", "Hai biến không liên quan", "Biến này gây ra biến kia"], "Dấu cho biết chiều, độ lớn cho biết mức chặt."],
    ["Biểu đồ phân tán cho thấy hai biến tương quan mạnh. Kết luận nào được phép?", ["Hai biến thay đổi cùng nhau", "x là nguyên nhân của y", "y là nguyên nhân của x", "Chắc chắn không có biến thứ ba"], "Muốn nói nhân quả phải có thêm bằng chứng, ví dụ thí nghiệm."],
    ["Trong biểu đồ bong bóng, giá trị thứ ba nên tỉ lệ với gì?", ["Diện tích bong bóng", "Bán kính bong bóng", "Chu vi bong bóng", "Độ đậm đường viền"], "Mắt so diện tích. Gấp đôi bán kính là gấp bốn diện tích."],
    ["Biểu đồ vòng nhiều lớp khác biểu đồ tròn ở điểm nào?", ["Hiện được nhiều chuỗi số liệu, mỗi vòng một chuỗi", "Không cần cộng đủ 100%", "So các phần chính xác hơn vì có lỗ trống ở giữa", "Dùng được cho số âm"], "Mỗi vòng vẫn là một tổng 100%, và so giữa các vòng khá khó."],
    ["Biểu đồ vùng chồng khó đọc ở chỗ nào?", ["Các vùng phía trên không có đáy phẳng", "Không hiện được tổng", "Không dùng được với trục thời gian", "Chỉ vẽ được một nhóm"], "Vùng trên bị đẩy lên xuống theo vùng dưới."],
    ["Chú giải (legend) dùng để làm gì?", ["Cho biết màu hoặc ký hiệu nào ứng với chuỗi nào", "Ghi tên biểu đồ", "Ghi đơn vị của trục", "Đánh dấu điểm cao nhất và thấp nhất của chuỗi"], "Chỉ có một chuỗi thì không cần chú giải."],
    ["Vạch chia trên trục cùng số đi kèm gọi là gì?", ["Tick và tick label", "Grid và legend", "Marker và line", "Figure và axes"], "Tick là vạch, tick label là số hoặc chữ cạnh vạch."],
    ["Trong matplotlib, Axes là gì?", ["Một vùng vẽ có trục riêng trong Figure", "Tên chung của trục ngang và trục dọc", "Toàn bộ cửa sổ hình", "Đường lưới của biểu đồ"], "Một Figure có thể chứa nhiều Axes. Axis (số ít) mới là một trục."],
    ["Đường cong spline nối các điểm có nhược điểm gì?", ["Gợi ra giá trị không có trong dữ liệu", "Làm mất các điểm dữ liệu", "Không vẽ được nhiều chuỗi cùng lúc", "Bắt buộc trục từ 0"], "Phần cong giữa hai điểm chỉ do thuật toán vẽ ra."],
    ["Thư viện Python nào là nền cho Seaborn?", ["Matplotlib", "Plotly", "Bokeh", "NumPy"], "Seaborn gọi matplotlib để vẽ."],
    ["Cần biểu đồ xem trên web, rê chuột hiện số. Chọn thư viện nào?", ["Plotly", "Matplotlib", "NumPy", "scikit-learn"], "Plotly và Bokeh tạo biểu đồ tương tác, matplotlib xuất ảnh tĩnh."],
    ["Lệnh nào cài matplotlib?", ["pip install matplotlib", "import matplotlib", "python matplotlib", "pip matplotlib install"], "import chỉ nạp thư viện đã cài."],
    ["Biểu đồ mật độ có tung độ cao nhất 0,2. Số 0,2 nghĩa là gì?", ["Mật độ, không phải số người hay phần trăm", "20% số quan sát", "Trung bình mỗi khoảng có 0,2 quan sát", "Trung bình bằng 0,2"], "Diện tích dưới cả đường bằng 1. Muốn có tỉ lệ thì tính diện tích trên một khoảng."],
    ["Dải màu nào hợp cho bản đồ nhiệt số khách, từ 0 đến 100?", ["Một màu từ nhạt đến đậm", "Bảy màu cầu vồng", "Đỏ cho số chẵn, xanh cho số lẻ", "Mỗi ô một màu ngẫu nhiên"], "Số liệu tăng một chiều thì màu cũng nên đậm dần một chiều."],
    ["Tương quan dương mạnh trên biểu đồ phân tán trông thế nào?", ["Các điểm bám quanh một đường đi lên", "Các điểm nằm rải đều", "Các điểm bám quanh một đường đi xuống", "Các điểm tụ thành một vòng tròn"], "x tăng thì y tăng, độ phân tán quanh đường nhỏ."],
    ["Dữ liệu có hai đỉnh rõ rệt. Biểu đồ nào che mất điều đó?", ["Hộp", "Histogram", "Mật độ", "Chấm từng điểm"], "Box plot chỉ giữ năm con số tóm tắt."],
  ]);
  /* Thành phần biểu đồ: khóa trùng data-p trong hình của chuong2.js */
  const tp = [["tieude", "Tiêu đề (title)", "ax.set_title()"], ["truc-x", "Tên trục ngang (x label)", "ax.set_xlabel()"], ["truc-y", "Tên trục dọc (y label)", "ax.set_ylabel()"], ["nhan", "Nhãn của vạch chia (tick label)", "ax.set_xticks(vị trí, nhãn)"], ["luoi", "Đường lưới (grid)", "ax.grid()"], ["chugiai", "Chú giải (legend)", "ax.legend()"], ["duong", "Đường dữ liệu (line)", "ax.plot()"], ["dau", "Điểm đánh dấu (marker)", "ax.plot(..., marker=\"o\")"], ["chuthich", "Chú thích tại điểm (annotation)", "ax.annotate()"], ["vach", "Vạch chia (tick)", "ax.set_xticks()"]].map((r, i) => ({ id: "v2-tp-" + (i + 1), p: r[0], n: r[1], l: r[2], q: "Tìm " + r[1] }));
  window.KPDL = window.KPDL || {};
  window.KPDL[12] = {
    title: "Chương 2: Các loại biểu đồ và thành phần của biểu đồ", chon, ontap, tp,
    acts: [{ id: "chon", n: "Trò chơi 1. Chọn biểu đồ nào?" }, { id: "doanr", n: "Trò chơi 2. Đoán hệ số tương quan" }, { id: "hopso", n: "Bài tập 3. Dựng biểu đồ hộp bằng tay" }, { id: "doc", n: "Trò chơi 4. Đọc biểu đồ" }, { id: "thanhphan", n: "Trò chơi 5. Chỉ đúng thành phần" }, { id: "dungmau", n: "Trò chơi 6. Dựng lại hình mẫu" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "r-doan": "Trò chơi 2: đoán r lệch quá 0,25", "hs-q1": "Bài tập 3: tứ phân vị Q1", "hs-q2": "Bài tập 3: trung vị", "hs-q3": "Bài tập 3: tứ phân vị Q3", "hs-iqr": "Bài tập 3: IQR", "hs-tren": "Bài tập 3: ranh giới ngoại lệ phía trên", "doc-cot": "Đọc biểu đồ cột nhóm", "doc-chong": "Đọc cột chồng", "doc-tron": "Đọc biểu đồ tròn", "doc-hop": "Đọc biểu đồ hộp", "doc-nhiet": "Đọc bản đồ nhiệt", "doc-duong": "Đọc biểu đồ đường", "doc-hist": "Đọc histogram", "doc-bong": "Đọc biểu đồ bong bóng",
      "mau-1": "Dựng hình mẫu: loại biểu đồ", "mau-2": "Dựng hình mẫu: cột trên trục", "mau-3": "Dựng hình mẫu: cột số liệu", "mau-4": "Dựng hình mẫu: cách xếp, sắp xếp hoặc nhóm màu", "mau-5": "Dựng hình mẫu: chi tiết trình bày" },
  };
})();
