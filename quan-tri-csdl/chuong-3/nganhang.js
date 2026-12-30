/* Ngân hàng câu hỏi chương 3. Thêm câu mới ở CUỐI mỗi mảng để mã câu cũ không đổi. Đáp án đầu tiên là đáp án đúng. */
window.KPDL = window.KPDL || {};
(function () {
  const { cau, loai } = CNSB;
  const T = "Hình chữ nhật", A = "Hình bầu dục", K = "Hình bầu dục, tên gạch chân", R = "Hình thoi";
  const kyhieu = loai("d3-kh", [
    [T, "SINHVIEN, các sinh viên của trường", "Tập thực thể."], [T, "SACH trong cửa hàng sách", "Mỗi cuốn sách có nhiều đặc điểm cần lưu."], [T, "NHACUNGCAP của siêu thị", "Đối tượng độc lập, có mã, tên, địa chỉ."], [T, "PHONGHOC, có số phòng, sức chứa", "Đối tượng có thuộc tính riêng."],
    [A, "Ngày sinh của sinh viên", "Thuộc tính."], [A, "Đơn giá của một cuốn sách", "Đặc điểm của SACH."], [A, "Điểm của một lượt đăng ký", "Thuộc tính, gắn vào mối quan hệ đăng ký."], [A, "Sức chứa của phòng học", "Đặc điểm của PHONGHOC."],
    [K, "Mã sinh viên", "Phân biệt các sinh viên."], [K, "Số hóa đơn", "Mỗi hóa đơn một số."], [K, "Biển số trong tập thực thể XEMAY", "Không có hai xe trùng biển số."], [K, "Mã nhà xuất bản", "Phân biệt các nhà xuất bản."],
    [R, "Đăng ký, giữa sinh viên và lớp tín chỉ", "Động từ nối hai tập thực thể."], [R, "Xuất bản, giữa nhà xuất bản và sách", "Mối quan hệ."], [R, "Quản lý, giữa nhân viên và nhân viên", "Mối quan hệ phản xạ."], [R, "Mượn, giữa bạn đọc và sách", "Mối quan hệ."],
  ]);
  const O = "1-1", N = "1-n", M = "n-n";
  const tiso2 = loai("d3-ts", [
    [O, "Mỗi lớp chính quy có một giáo viên chủ nhiệm, mỗi giáo viên chủ nhiệm tối đa một lớp.", "Hai chiều đều tối đa một."], [O, "Mỗi công dân có một căn cước còn hiệu lực, mỗi căn cước cấp cho một công dân.", "Một đi với một."], [O, "Mỗi tỉnh có một chủ tịch đương nhiệm, mỗi người làm chủ tịch tối đa một tỉnh.", "Hai chiều đều tối đa một."], [O, "Mỗi xe đang lưu hành có một biển số, mỗi biển số gắn với một xe.", "Một đi với một."],
    [N, "Một khách hàng có nhiều hóa đơn, mỗi hóa đơn của một khách hàng.", "Phía n là HOADON."], [N, "Một học phần mở nhiều lớp tín chỉ, mỗi lớp thuộc một học phần.", "Phía n là LOPTC."], [N, "Một nhà xuất bản in nhiều đầu sách, mỗi đầu sách do một nhà xuất bản phát hành.", "Phía n là SACH."], [N, "Một khoa có nhiều giảng viên, mỗi giảng viên thuộc một khoa.", "Phía n là GIANGVIEN."], [N, "Một nhân viên quản lý nhiều nhân viên, mỗi nhân viên có một quản lý trực tiếp.", "Phản xạ, vẫn là 1-n."], [N, "Một tài khoản mạng xã hội đăng nhiều bài, mỗi bài do một tài khoản đăng.", "Phía n là BAIDANG."],
    [M, "Sinh viên đăng ký nhiều lớp, mỗi lớp có nhiều sinh viên.", "Hai chiều đều nhiều."], [M, "Một phiếu xuất gồm nhiều sách, một sách có trong nhiều phiếu xuất.", "Hai chiều đều nhiều."], [M, "Một bộ phim có nhiều diễn viên, một diễn viên đóng nhiều phim.", "Hai chiều đều nhiều."], [M, "Một bác sĩ khám nhiều bệnh nhân, một bệnh nhân qua nhiều bác sĩ.", "Hai chiều đều nhiều."], [M, "Một bài hát nằm trong nhiều danh sách phát, một danh sách phát có nhiều bài hát.", "Hai chiều đều nhiều."], [M, "Một món ăn cần nhiều nguyên liệu, một nguyên liệu dùng cho nhiều món.", "Hai chiều đều nhiều."],
  ]);
  const ontap = cau("d3-ot", [
    ["Trong ký hiệu Chen, hình thoi biểu diễn gì?", ["Mối quan hệ", "Tập thực thể", "Thuộc tính", "Khóa chính"], "Chữ nhật là tập thực thể, bầu dục là thuộc tính."],
    ["Điểm thi nên gắn vào đâu trong sơ đồ quản lý sinh viên?", ["Mối quan hệ đăng ký giữa SINHVIEN và LOPTINCHI", "Tập thực thể SINHVIEN, vì điểm là của sinh viên", "Tập thực thể LOPTINCHI, vì điểm là của lớp", "Tập thực thể GIAOVIEN, vì giáo viên chấm điểm"], "Phải biết cả sinh viên và lớp mới xác định được điểm."],
    ["Một người có thể có nhiều số điện thoại. SDT là thuộc tính gì?", ["Đa trị", "Đơn trị", "Gộp", "Khóa"], "Đa trị: một thực thể nhận nhiều giá trị."],
    ["DiaChi gồm SoNha, Duong, Phuong, Tinh. DiaChi là thuộc tính gì?", ["Gộp", "Đa trị", "Khóa", "Dẫn xuất"], "Chia được thành các phần nhỏ có nghĩa."],
    ["Quan hệ giữa GIAOVIEN, MONHOC, PHONGHOC trong cùng một buổi dạy có cấp mấy?", ["Cấp ba", "Cấp hai", "Cấp một", "Không có cấp"], "Cấp là số tập thực thể tham gia."],
    ["Quan hệ phản xạ là gì?", ["Một tập thực thể quan hệ với chính nó", "Hai tập thực thể có hai mối quan hệ", "Quan hệ mà cả hai phía đều là 1", "Quan hệ không có thuộc tính nào"], "Ví dụ NHANVIEN quản lý NHANVIEN."],
    ["GIAMDOC ISA NHANVIEN có nghĩa là:", ["Giám đốc là một loại nhân viên, thừa hưởng khóa của nhân viên", "Giám đốc quản lý tất cả nhân viên trong công ty", "Mỗi nhân viên có một giám đốc trực tiếp phụ trách", "Giám đốc và nhân viên không có điểm chung nào"], "ISA đọc là \"is a\"."],
    ["Theo quy ước trong bài giảng, mũi tên trên cung chỉ về phía:", ["1", "n", "Bất kỳ", "Thuộc tính"], "Cung không mũi tên là phía n."],
    ["Một GIANHANG do nhiều NHANVIEN phụ trách, một NHANVIEN phụ trách nhiều GIANHANG. Vẽ cung thế nào?", ["Cả hai cung đều không mũi tên", "Cả hai cung đều có mũi tên", "Chỉ có mũi tên về phía GIANHANG", "Chỉ có mũi tên về phía NHANVIEN"], "Quan hệ n-n."],
    ["Vì sao HoTen không nên làm khóa của SINHVIEN?", ["Hai sinh viên có thể trùng họ tên", "Họ tên chứa dấu tiếng Việt", "Họ tên dài hơn mã sinh viên", "Họ tên là thuộc tính gộp"], "Khóa phải phân biệt được mọi thực thể, kể cả sau này."],
    ["Tên nào đúng quy ước cho một tập thực thể trong bài giảng?", ["NHACUNGCAP", "Nhà cung cấp", "CungCap", "cung_cấp_hàng"], "Danh từ, IN HOA, không dấu."],
    ["Tên nào hợp với một mối quan hệ?", ["Đăng ký", "SINHVIEN", "MaSV", "Danh sách"], "Mối quan hệ đặt tên bằng động từ."],
    ["Khi nào nên tách DIACHI thành một tập thực thể riêng?", ["Khi nhiều khách dùng chung và cần quản lý riêng từng địa chỉ", "Khi địa chỉ viết dài hơn một dòng trên màn hình nhập liệu", "Khi muốn sơ đồ có nhiều hình chữ nhật hơn để dễ nhìn", "Khi địa chỉ có chứa chữ số và cả chữ cái tiếng Việt"], "Có đặc điểm riêng và tham gia quan hệ riêng thì nên là thực thể."],
    ["Mỗi ca sĩ thuộc tối đa một công ty, một công ty có nhiều ca sĩ. Mũi tên chỉ về:", ["CONGTY", "CASI", "Cả hai", "Không bên nào"], "Phía 1 là CONGTY."],
  ]);
  /* Cặp dùng để sinh sơ đồ đọc hiểu: tên A, tên B, động từ, nói "một a", "một b" */
  const cap = [["SINHVIEN", "CAULACBO", "Tham gia", "sinh viên", "câu lạc bộ"], ["GIANGVIEN", "DETAI", "Chủ trì", "giảng viên", "đề tài"], ["KHACHHANG", "THETHANHVIEN", "Sở hữu", "khách hàng", "thẻ thành viên"], ["TOURDULICH", "DIEMDEN", "Ghé", "tour", "điểm đến"], ["NHANVIEN", "DUAN", "Làm việc", "nhân viên", "dự án"], ["BENHNHAN", "PHONGBENH", "Nằm", "bệnh nhân", "phòng bệnh"], ["TACGIA", "BAIBAO", "Viết", "tác giả", "bài báo"], ["XEBUYT", "TUYEN", "Chạy", "xe buýt", "tuyến"]];
  /* Bài vẽ: thực thể cần có, mối quan hệ [A, B, phía A, phía B] và thuộc tính bắt buộc của mối quan hệ */
  const ve = CNSB.bai("d3-ve", [
    { ten: "Thư viện", de: "Thư viện có các tác giả (TACGIA), sách (SACH) và bạn đọc (BANDOC). Một tác giả viết nhiều sách, một sách có thể do nhiều tác giả viết. Một bạn đọc mượn nhiều sách, một sách được nhiều người mượn ở những lần khác nhau. Mỗi lần mượn cần lưu ngày mượn (NgayMuon).", te: ["TACGIA", "SACH", "BANDOC"], qh: [["TACGIA", "SACH", "n", "n"], ["BANDOC", "SACH", "n", "n", "NgayMuon"]] },
    { ten: "Phòng khám", de: "Phòng khám có bác sĩ (BACSI), bệnh nhân (BENHNHAN) và chuyên khoa (CHUYENKHOA). Mỗi bác sĩ thuộc một chuyên khoa, một chuyên khoa có nhiều bác sĩ. Một bác sĩ khám nhiều bệnh nhân, một bệnh nhân có thể được nhiều bác sĩ khám. Mỗi lần khám ghi chẩn đoán (ChanDoan).", te: ["BACSI", "BENHNHAN", "CHUYENKHOA"], qh: [["CHUYENKHOA", "BACSI", "1", "n"], ["BACSI", "BENHNHAN", "n", "n", "ChanDoan"]] },
    { ten: "Đặt món", de: "Quán ăn có bàn (BAN), hóa đơn (HOADON) và món ăn (MONAN). Một bàn có nhiều hóa đơn trong ngày, mỗi hóa đơn của một bàn. Một hóa đơn gồm nhiều món, một món có trong nhiều hóa đơn, cần lưu số lượng (SoLuong) của từng món.", te: ["BAN", "HOADON", "MONAN"], qh: [["BAN", "HOADON", "1", "n"], ["HOADON", "MONAN", "n", "n", "SoLuong"]] },
    { ten: "Nhân sự", de: "Công ty có phòng ban (PHONGBAN), nhân viên (NHANVIEN) và dự án (DUAN). Mỗi nhân viên thuộc một phòng ban, phòng ban có nhiều nhân viên. Mỗi nhân viên tham gia nhiều dự án, mỗi dự án có nhiều nhân viên, cần lưu số giờ (SoGio) mỗi người làm cho từng dự án.", te: ["PHONGBAN", "NHANVIEN", "DUAN"], qh: [["PHONGBAN", "NHANVIEN", "1", "n"], ["NHANVIEN", "DUAN", "n", "n", "SoGio"]] },
    { ten: "Ký túc xá", de: "Ký túc xá có tòa nhà (TOANHA), phòng (PHONG) và sinh viên (SINHVIEN). Mỗi tòa nhà có nhiều phòng, mỗi phòng thuộc một tòa nhà. Mỗi phòng có nhiều sinh viên, mỗi sinh viên ở một phòng.", te: ["TOANHA", "PHONG", "SINHVIEN"], qh: [["TOANHA", "PHONG", "1", "n"], ["PHONG", "SINHVIEN", "1", "n"]] },
  ]);
  window.KPDL[23] = { title: "Chương 3: Mô hình thực thể, mối quan hệ", acts: [{ id: "kyhieu", n: "Ký hiệu" }, { id: "tiso2", n: "Tỉ số mối quan hệ" }, { id: "docsd", n: "Đọc sơ đồ" }, { id: "loisd", n: "Tìm lỗi sơ đồ" }, { id: "veerd", n: "Vẽ theo mô tả" }, { id: "ontap", n: "Ôn tập" }],
    N1: [T, A, K, R], N2: [O, N, M], cap, kyhieu, tiso2, ve, ontap, sinh: { "d3-doc": "Đọc tỉ số trên sơ đồ", "d3-loi": "Tìm lỗi trên sơ đồ" } };
})();
