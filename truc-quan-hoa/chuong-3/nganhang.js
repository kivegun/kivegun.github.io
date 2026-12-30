/* Ngân hàng câu hỏi chương 3. Thêm câu mới ở CUỐI mỗi mảng. Lựa chọn đầu tiên là đáp án đúng, trang tự xáo khi hiện. */
(function () {
  const cau = (t, ds) => ds.map((r, i) => ({ id: `${t}-${i + 1}`, q: r[0], o: r[1], a: r[1][0], why: r[2] }));
  const thuvien = cau("v3-tv", [
    ["In biểu đồ vào báo cáo giấy, cần chỉnh từng chi tiết nhỏ.", ["Matplotlib", "Plotly", "PyGWalker", "NumPy"], "Matplotlib xuất ảnh tĩnh và cho chỉnh mọi thành phần."],
    ["Đặt biểu đồ lên trang web, người xem rê chuột để thấy số.", ["Plotly", "Matplotlib", "Seaborn", "pandas.plot"], "Plotly tạo biểu đồ HTML tương tác."],
    ["Vẽ biểu đồ hộp theo hai lớp phân nhóm chỉ bằng một lệnh, dữ liệu là DataFrame.", ["Seaborn", "NumPy", "PyGWalker", "openpyxl"], "sns.boxplot nhận data, x, y và hue."],
    ["Kéo thả các cột để dò dữ liệu ngay trong Jupyter, ít viết code.", ["PyGWalker", "Matplotlib", "NumPy", "Seaborn"], "PyGWalker mở giao diện kéo thả trên một DataFrame."],
    ["Xem thật nhanh hình dạng của một cột trong DataFrame lúc đang làm sạch dữ liệu.", ["pandas.plot", "Plotly", "PyGWalker", "Bokeh"], "df[\"cot\"].plot() là đủ, không cần import thêm lệnh vẽ."],
    ["Làm biểu đồ có nút phát, chạy qua từng năm.", ["Plotly", "Seaborn", "pandas.plot", "NumPy"], "plotly.express có tham số animation_frame."],
    ["Cần một bảng màu và lưới nền đẹp sẵn cho biểu đồ thống kê tĩnh.", ["Seaborn", "NumPy", "Plotly", "PyGWalker"], "sns.set_theme() đổi kiểu mặc định của matplotlib."],
    ["Đọc tệp CSV và cộng doanh thu theo tháng trước khi vẽ.", ["pandas", "Matplotlib", "Seaborn", "Plotly"], "pandas lo phần đọc và tổng hợp, thư viện vẽ chỉ vẽ kết quả."],
    ["Ghép bốn vùng vẽ vào một ảnh PNG gửi qua thư.", ["Matplotlib", "PyGWalker", "NumPy", "pandas.read_csv"], "plt.subplots(2, 2) tạo bốn vùng vẽ trong một Figure."],
    ["Vẽ ma trận tương quan có ghi số trong từng ô bằng một lệnh.", ["Seaborn", "NumPy", "pandas.plot", "PyGWalker"], "sns.heatmap(df.corr(), annot=True)."],
  ]);
  const lenh = cau("v3-l", [
    ["<code>ax.plot(x, y, marker=\"o\")</code> vẽ gì?", ["Đường có chấm tròn tại mỗi điểm", "Chỉ các chấm tròn, không có đường", "Biểu đồ tròn", "Cột có viền tròn"], "marker thêm ký hiệu, đường nối vẫn còn."],
    ["Muốn chỉ có chấm, không có đường, dùng lệnh nào?", ["ax.scatter(x, y)", "ax.plot(x, y)", "ax.bar(x, y)", "ax.hist(x)"], "scatter vẽ từng điểm rời."],
    ["<code>ax.barh(ten, so)</code> cho ra gì?", ["Thanh nằm ngang", "Cột đứng xếp cạnh nhau", "Histogram", "Cột chồng"], "Chữ h là horizontal."],
    ["<code>ax.hist(tuoi, bins=10)</code>: số 10 là gì?", ["Số khoảng chia", "Độ rộng mỗi khoảng", "Số người mỗi cột", "Tuổi nhỏ nhất"], "bins là số nguyên thì đó là số khoảng."],
    ["<code>plt.subplots(2, 3)</code> tạo mấy vùng vẽ?", ["6", "5", "2", "3"], "2 hàng nhân 3 cột."],
    ["Sau <code>fig, ax = plt.subplots(2, 2)</code>, vùng vẽ góc dưới bên trái là gì?", ["ax[1, 0]", "ax[0, 1]", "ax[2, 1]", "ax[1, 1]"], "Chỉ số bắt đầu từ 0, hàng trước cột sau."],
    ["Gọi <code>ax.legend()</code> mà không thấy chú giải. Thiếu gì?", ["label trong lệnh vẽ", "plt.show() ở cuối đoạn code", "ax.grid()", "figsize"], "Chú giải lấy chữ từ tham số label."],
    ["Lệnh lưu hình phải đặt ở đâu cho chắc?", ["fig.savefig() trước plt.show()", "fig.savefig() sau plt.show()", "Trước lệnh import", "Trong ax.plot()"], "Khi chạy tệp .py, đóng cửa sổ hình xong thì figure có thể đã bị hủy."],
    ["<code>df.groupby(\"thang\")[\"doanh_thu\"].sum()</code> trả về gì?", ["Tổng doanh thu của từng tháng", "Tổng doanh thu cả năm", "Số hóa đơn mỗi tháng", "Tháng có doanh thu cao nhất"], "groupby chia nhóm theo tháng rồi cộng trong từng nhóm."],
    ["Trong <code>ax.pie(so, labels=ten, autopct=\"%.1f%%\")</code>, autopct làm gì?", ["Ghi phần trăm lên từng phần", "Tô màu tự động", "Xếp các phần giảm dần", "Tách phần lớn nhất ra ngoài"], "%.1f là một chữ số thập phân, %% in ra dấu %."],
    ["Trong <code>px.scatter(df, x=\"a\", y=\"b\", animation_frame=\"nam\")</code>, animation_frame làm gì?", ["Mỗi năm là một khung hình", "Vẽ thêm một trục thời gian", "Tô màu theo năm", "Lọc bỏ các năm cũ"], "Plotly thêm nút phát và thanh trượt theo năm."],
    ["<code>sns.heatmap(bang, annot=True)</code>: annot=True làm gì?", ["Ghi số vào từng ô", "Thêm tiêu đề", "Xếp lại hàng cột", "Bỏ thang màu"], "Muốn định dạng số thì thêm fmt."],
    ["Hai biểu đồ con bị chữ đè lên nhau. Thử lệnh nào trước?", ["fig.tight_layout()", "ax.legend()", "plt.close()", "ax.grid(False)"], "tight_layout tính lại khoảng cách giữa các vùng vẽ."],
    ["Đổi khung hình thành 10 x 4 inch bằng tham số nào?", ["figsize=(10, 4)", "dpi=(10, 4)", "size=10, 4", "bins=(10, 4)"], "dpi là số điểm ảnh trên mỗi inch."],
  ]);
  const ontap = cau("v3-ot", [
    ["Chuỗi x có 12 phần tử, y có 11. Gọi ax.plot(x, y) thì sao?", ["Báo lỗi ValueError", "Vẽ 11 điểm đầu", "Vẽ 12 điểm, điểm cuối bằng 0", "Tự lặp lại điểm cuối"], "Hai dãy phải cùng độ dài."],
    ["Cột tháng đọc từ CSV bị xếp 1, 10, 11, 12, 2... Vì sao?", ["Tháng đang là chữ, không phải số", "CSV bị lỗi phông", "pandas luôn xếp tháng theo cách này", "Thiếu plt.show()"], "Chuỗi ký tự xếp theo thứ tự từ điển. Đổi bằng astype(int)."],
    ["Trong matplotlib, nên đặt tiêu đề của một vùng vẽ bằng lệnh nào?", ["ax.set_title()", "ax.title()", "fig.label()", "ax.header()"], "Với plt thì là plt.title()."],
    ["fig.suptitle() khác ax.set_title() ở đâu?", ["Là tiêu đề chung của cả Figure", "Chữ luôn in nghiêng", "Chỉ dùng được cho biểu đồ tròn", "Đặt tên trục trên"], "Dashboard nhiều vùng vẽ cần một tiêu đề chung."],
    ["Để so cột giữa các vùng vẽ cạnh nhau cho công bằng thì làm gì?", ["Dùng chung thang trục dọc", "Tô các cột cùng một màu", "Bỏ tên trục", "Tăng dpi"], "plt.subplots(1, 2, sharey=True)."],
    ["Muốn một biểu đồ rộng bằng hai biểu đồ dưới, dùng gì?", ["GridSpec", "tight_layout", "legend", "colorbar"], "GridSpec cho một vùng vẽ chiếm nhiều ô."],
    ["Trong Jupyter, PyGWalker được mở bằng lệnh nào?", ["pyg.walk(df)", "pyg.plot(df)", "df.pygwalker()", "pyg.show()"], "import pygwalker as pyg trước."],
    ["Lưu biểu đồ plotly để gửi cho người không có Python?", ["fig.write_html(\"bieu-do.html\")", "fig.savefig(\"bieu-do.html\")", "fig.to_csv()", "plt.show()"], "Tệp HTML mở bằng trình duyệt, vẫn tương tác được."],
    ["Seaborn vẽ xong, muốn đổi tiêu đề thì làm sao?", ["Dùng ax mà seaborn trả về rồi ax.set_title()", "Phải vẽ lại toàn bộ biểu đồ bằng plotly", "Không đổi được", "Sửa tên cột trong CSV"], "Hàm mức axes của seaborn trả về Axes của matplotlib."],
    ["groupby rồi sum, sau đó .sort_values(ascending=False) để làm gì trước khi vẽ cột?", ["Cột xếp từ cao xuống thấp", "Bỏ giá trị trùng", "Cột xếp theo bảng chữ cái", "Làm tròn số"], "Matplotlib vẽ đúng thứ tự dữ liệu đưa vào."],
    ["Chạy ô code báo KeyError: 'Doanh_thu'. Nguyên nhân hay gặp?", ["Tên cột viết sai chữ hoa", "Thiếu thư viện", "Hết bộ nhớ", "Trục không bắt đầu từ 0"], "In df.columns để xem tên đúng: doanh_thu."],
    ["Dashboard Python cần phần nào ở vị trí dễ thấy nhất?", ["Các con số chính (KPI)", "Biểu đồ chi tiết nhất", "Chú giải màu", "Ngày tạo tệp"], "Người xem thường đọc từ góc trên bên trái."],
    ["Tham số alpha trong ax.scatter có tác dụng gì?", ["Độ trong suốt của chấm", "Kích thước chấm", "Kiểu ký hiệu", "Độ nghiêng đường xu hướng"], "Nhiều điểm chồng nhau thì giảm alpha để thấy chỗ dày."],
    ["Lưu ảnh nét hơn để in thì tăng tham số nào của savefig?", ["dpi", "bins", "alpha", "lw"], "Bản in thường dùng 300 dpi."],
    ["Dữ liệu có 5 cửa hàng và 12 tháng, muốn cả bảng trong một hình không rối. Chọn gì?", ["Bản đồ nhiệt", "5 biểu đồ tròn", "Histogram", "60 cột cạnh nhau"], "pivot_table rồi vẽ heatmap."],
    ["Vì sao nên dùng fig, ax thay cho gọi plt.plot liên tục?", ["Biết chắc đang sửa vùng vẽ nào", "Code chạy nhanh hơn nhiều lần", "Không cần import", "Ảnh nhẹ hơn"], "Khi có từ hai vùng vẽ, plt luôn tác động lên vùng hiện tại, dễ nhầm."],
  ]);
  window.KPDL = window.KPDL || {};
  window.KPDL[13] = {
    title: "Chương 3: Trực quan hóa dữ liệu với Python", thuvien, lenh, ontap,
    acts: [{ id: "thuvien", n: "Trò chơi 1. Dùng thư viện nào?" }, { id: "cot", n: "Bài tập 2. Biểu đồ cột" }, { id: "duong", n: "Bài tập 3. Biểu đồ đường" }, { id: "sua", n: "Bài tập 4. Sửa code hỏng" }, { id: "lenh", n: "Trò chơi 5. Lệnh này làm gì?" }, { id: "chuthich", n: "Bài tập 6. Chú thích điểm cao nhất" }, { id: "dash", n: "Bài tập 7. Dashboard bốn vùng" }, { id: "ontap", n: "Ôn tập cuối chương" }],
    sinh: { "cot-1": "Bài cột: đúng loại và đủ cột", "cot-2": "Bài cột: số liệu", "cot-3": "Bài cột: xếp giảm dần", "cot-4": "Bài cột: tiêu đề", "cot-5": "Bài cột: tên trục dọc", "duong-1": "Bài đường: hai đường", "duong-2": "Bài đường: đủ 12 tháng", "duong-3": "Bài đường: số liệu", "duong-4": "Bài đường: chú giải", "duong-5": "Bài đường: tiêu đề và tên trục",
      "sua-1": "Sửa code: chạy không lỗi", "sua-2": "Sửa code: có hình", "sua-3": "Sửa code: số liệu đúng", "sua-4": "Sửa code: thành phần còn thiếu", "ct-1": "Chú thích: có annotate", "ct-2": "Chú thích: đúng điểm cao nhất", "ct-3": "Chú thích: có mũi tên", "ct-4": "Chú thích: tiêu đề và tên trục", "dash-1": "Dashboard: bốn vùng vẽ", "dash-2": "Dashboard: ít nhất ba loại biểu đồ", "dash-3": "Dashboard: tiêu đề từng vùng", "dash-4": "Dashboard: tiêu đề chung", "dash-5": "Dashboard: chữ không đè nhau" },
  };
})();
