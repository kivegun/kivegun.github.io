/* Cơ sở dữ liệu mẫu. Tên người, số điện thoại, điểm đều là dữ liệu đặt ra để luyện tập. */
(function (root) {
  "use strict";
  const SV = [
    ["SV01", "Nguyễn Minh An", "2005-03-14", "Huế", "0905000101"], ["SV02", "Trần Thu Bình", "2005-09-02", "Quảng Trị", "0905000102"], ["SV03", "Lê Quốc Cường", "2004-12-20", "Đà Nẵng", "0905000103"], ["SV04", "Phạm Hoài Dung", "2005-06-01", "Huế", "0905000104"],
    ["SV05", "Nguyễn Hải Đăng", "2004-09-02", "Quảng Bình", "0905000105"], ["SV06", "Hoàng Khánh Giang", "2005-11-23", "Huế", null], ["SV07", "Võ Thanh Hà", "2006-01-08", "Quảng Nam", "0905000107"], ["SV08", "Đặng Gia Huy", "2005-04-30", "Đà Nẵng", "0905000108"],
    ["SV09", "Nguyễn Lan Hương", "2005-08-17", "Quảng Trị", "0905000109"], ["SV10", "Bùi Đức Khải", "2004-02-29", "Hà Tĩnh", "0905000110"], ["SV11", "Trần Ngọc Linh", "2005-12-05", "Huế", "0905000111"], ["SV12", "Phan Nhật Minh", "2006-02-11", "Nghệ An", null], ["SV13", "Nguyễn Trà My", "2005-05-19", "Huế", "0905000113"], ["SV14", "Lê Bảo Ngọc", "2005-10-10", "Quảng Bình", "0905000114"]];
  const GV = [["GV01", "Hồ Văn Phúc", "1980-05-12", "Huế", "0914000201"], ["GV02", "Trương Mỹ Quyên", "1985-11-03", "Huế", "0914000202"], ["GV03", "Dương Tấn Sang", "1978-07-25", "Đà Nẵng", "0914000203"], ["GV04", "Cao Thùy Trang", "1990-01-30", "Quảng Trị", "0914000204"], ["GV05", "Mai Xuân Tùng", "1988-09-09", "Huế", null]];
  const HP = [["HP01", "Cơ sở dữ liệu"], ["HP02", "Quản trị cơ sở dữ liệu"], ["HP03", "Khai phá dữ liệu"], ["HP04", "Lập trình Python"], ["HP05", "Thương mại điện tử"], ["HP06", "Học máy"]];
  const LOP = [["L01", "CSDL-N01", "2025-09-08", "2025-12-20", 40, "GV01", "HP01"], ["L02", "CSDL-N02", "2025-09-08", "2025-12-20", 35, "GV02", "HP01"], ["L03", "QTCSDL-N01", "2026-01-12", "2026-05-15", 45, "GV01", "HP02"], ["L04", "KPDL-N01", "2026-01-12", "2026-05-15", 40, "GV03", "HP03"], ["L05", "PYTHON-N01", "2025-09-08", "2025-12-20", 50, "GV04", "HP04"], ["L06", "PYTHON-N02", "2026-01-12", null, 50, "GV04", "HP04"], ["L07", "TMDT-N01", "2026-01-12", null, 60, null, "HP05"]];
  const DK = [["SV01", "L01", 8.5], ["SV01", "L03", 9], ["SV01", "L05", 7.8], ["SV02", "L01", 6.5], ["SV02", "L04", 7.2], ["SV03", "L01", 4], ["SV03", "L05", 5.5], ["SV04", "L02", 9.2], ["SV04", "L03", 8.7], ["SV04", "L04", 8.9], ["SV05", "L02", 7], ["SV05", "L03", 6.8], ["SV06", "L01", 3.5], ["SV06", "L05", 6], ["SV07", "L02", 8], ["SV07", "L06", null], ["SV08", "L01", 7.5], ["SV08", "L03", 7.5], ["SV08", "L05", 9.4], ["SV09", "L03", 5], ["SV09", "L04", 6.3], ["SV10", "L01", 8.8], ["SV10", "L04", 9.1], ["SV11", "L03", 9], ["SV11", "L05", 8.1], ["SV12", "L06", null], ["SV13", "L01", 5.8], ["SV13", "L03", 7.9], ["SV13", "L04", 4.5], ["SV13", "L06", null]];
  /* Bộ thứ hai chỉ dùng để chấm: cùng cấu trúc, khác số liệu */
  const bo2 = () => {
    const h = ["Nguyễn", "Trần", "Lê", "Nguyễn", "Phạm", "Huỳnh"], d = ["Hữu", "Thị", "Ngọc", "Quang"], t = ["Ánh", "Bảo", "Chi", "Duy", "Hạnh", "Kiên", "Loan", "Nam", "Oanh", "Phong", "Quân", "Sơn", "Thảo", "Uyên", "Vinh", "Yến"], q = ["Huế", "Đà Nẵng", "Quảng Trị", "Hà Tĩnh"], p = (n) => String(n).padStart(2, "0");
    const S = t.map((x, i) => ["SV" + p(i + 1), `${h[i % 6]} ${d[(i * 3) % 4]} ${x}`, i === 4 ? "2005-09-02" : i === 9 ? "2006-09-02" : `${2004 + (i % 3)}-${p(1 + (i * 5) % 12)}-${p(1 + (i * 11) % 28)}`, q[(i * 7) % 4], i % 5 === 3 ? null : "09051" + String(20000 + i * 37)]);
    const G = GV.map((g, i) => [g[0], ["Lý Hoài Nam", "Đỗ Kim Oanh", "Tạ Quốc Việt", "Nguyễn Mai Anh", "Vũ Đình Long"][i], g[2], q[i % 4], i === 2 ? null : g[4]]);
    const L = LOP.map((l, i) => [l[0], l[1], l[2], i === 3 ? null : l[3], 30 + i * 4, ["GV02", "GV02", "GV03", "GV01", null, "GV04", "GV03"][i], l[6]]), K = [];
    S.forEach((s, i) => L.forEach((l, j) => { if ((i * 5 + j * 3) % 7 < 3 && i !== 7) K.push([s[0], l[0], (i + j) % 9 === 0 ? null : ((i * 37 + j * 53) % 71) / 10 + 3]); }));
    return [S, G, HP, L, K.map((k) => [k[0], k[1], k[2] == null ? null : Math.round(k[2] * 10) / 10])];
  };
  const v = (x, he) => (x == null ? "NULL" : typeof x === "number" ? String(x) : (he === "ss" && /[^\x00-\x7f]/.test(x) ? "N" : "") + "'" + x.replace(/'/g, "''") + "'");
  const chen = (b, R, he, cot) => `INSERT INTO ${b}${cot ? ` (${cot})` : ""} VALUES\n${R.map((r) => "  (" + r.map((x) => v(x, he)).join(", ") + ")").join(",\n")};\n`;
  const QLSV_BANG = (he) => { const n = he === "ss" ? "NVARCHAR" : "VARCHAR"; return `CREATE TABLE SV (
  IDSV VARCHAR(10) PRIMARY KEY,
  HoTen ${n}(50) NOT NULL,
  NgaySinh DATE,
  DiaChi ${n}(100),
  SDT VARCHAR(10)
);
CREATE TABLE GV (
  IDGV VARCHAR(10) PRIMARY KEY,
  HoTen ${n}(50) NOT NULL,
  NgaySinh DATE,
  DiaChi ${n}(100),
  SDT VARCHAR(10)
);
CREATE TABLE HOCPHAN (
  IDHP VARCHAR(10) PRIMARY KEY,
  TenHP ${n}(100) NOT NULL
);
CREATE TABLE LOPTC (
  IDLopTC VARCHAR(10) PRIMARY KEY,
  TenLopTC ${n}(50) NOT NULL,
  TGBatDau DATE,
  TGKetThuc DATE,
  SiSo INT,
  IDGV VARCHAR(10),
  IDHP VARCHAR(10),
  CONSTRAINT FK_LOPTC_GV FOREIGN KEY (IDGV) REFERENCES GV(IDGV),
  CONSTRAINT FK_LOPTC_HP FOREIGN KEY (IDHP) REFERENCES HOCPHAN(IDHP)
);
CREATE TABLE TCDANGKY (
  IDSV VARCHAR(10),
  IDLopTC VARCHAR(10),
  Diem DECIMAL(4,2),
  PRIMARY KEY (IDSV, IDLopTC),
  CONSTRAINT FK_DK_SV FOREIGN KEY (IDSV) REFERENCES SV(IDSV),
  CONSTRAINT FK_DK_LOP FOREIGN KEY (IDLopTC) REFERENCES LOPTC(IDLopTC)
);
`; };
  const mo = (he, ten) => (he === "ss" ? `CREATE DATABASE ${ten};\nGO\nUSE ${ten};\nGO\n` : `CREATE DATABASE ${ten};\nUSE ${ten};\n`);
  const xong = (he) => (he === "ss" ? "GO\n" : "");
  const QLSV = (he, bo) => { const [a, b, c, d, e] = bo === 2 ? bo2() : [SV, GV, HP, LOP, DK]; return mo(he, "QLSV") + QLSV_BANG(he) + chen("SV", a, he) + chen("GV", b, he) + chen("HOCPHAN", c, he) + chen("LOPTC", d, he) + chen("TCDANGKY", e, he) + xong(he); };
  /* Cửa hàng sách ABC ở chương 4 */
  const NHASACH = (he) => { const n = he === "ss" ? "NVARCHAR" : "VARCHAR"; return mo(he, "NHASACH") + `CREATE TABLE NXB (MaNXB VARCHAR(10) PRIMARY KEY, TenNXB ${n}(100) NOT NULL, DiaChi ${n}(100));
CREATE TABLE GIANHANG (MaGH VARCHAR(10) PRIMARY KEY, TenGH ${n}(50) NOT NULL);
CREATE TABLE SACH (MaSach VARCHAR(10) PRIMARY KEY, TenSach ${n}(100) NOT NULL, DonGia INT CHECK (DonGia > 0), SoLuongTon INT, MaNXB VARCHAR(10), MaGH VARCHAR(10), FOREIGN KEY (MaNXB) REFERENCES NXB(MaNXB), FOREIGN KEY (MaGH) REFERENCES GIANHANG(MaGH));
CREATE TABLE PHIEUXUAT (SoPhieu VARCHAR(10) PRIMARY KEY, NgayXuat DATE NOT NULL, MaNXB VARCHAR(10), FOREIGN KEY (MaNXB) REFERENCES NXB(MaNXB));
CREATE TABLE CTPHIEUXUAT (SoPhieu VARCHAR(10), MaSach VARCHAR(10), SoLuong INT NOT NULL, PRIMARY KEY (SoPhieu, MaSach), FOREIGN KEY (SoPhieu) REFERENCES PHIEUXUAT(SoPhieu), FOREIGN KEY (MaSach) REFERENCES SACH(MaSach));
CREATE TABLE NHANVIEN (MaNV VARCHAR(10) PRIMARY KEY, HoTen ${n}(50) NOT NULL, MaQL VARCHAR(10), Luong INT, FOREIGN KEY (MaQL) REFERENCES NHANVIEN(MaNV));
CREATE TABLE PHUTRACH (MaNV VARCHAR(10), MaGH VARCHAR(10), PRIMARY KEY (MaNV, MaGH), FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV), FOREIGN KEY (MaGH) REFERENCES GIANHANG(MaGH));
` + chen("NXB", [["N1", "NXB Sông Hương", "Huế"], ["N2", "NXB Ngân Hà", "Hà Nội"], ["N3", "NXB Phương Đông", "TP. Hồ Chí Minh"]], he) + chen("GIANHANG", [["G1", "Công nghệ"], ["G2", "Kinh tế"], ["G3", "Thiếu nhi"]], he) +
    chen("SACH", [["S01", "Nhập môn SQL", 95000, 120, "N1", "G1"], ["S02", "Thiết kế cơ sở dữ liệu", 138000, 60, "N2", "G1"], ["S03", "Python cho phân tích", 165000, 45, "N2", "G1"], ["S04", "Kinh tế vi mô", 120000, 80, "N3", "G2"], ["S05", "Marketing số", 142000, 30, "N3", "G2"], ["S06", "Chuyện kể bên sông", 45000, 200, "N1", "G3"], ["S07", "Toán vui lớp ba", 38000, 0, null, "G3"]], he) +
    chen("PHIEUXUAT", [["PX01", "2026-03-02", "N1"], ["PX02", "2026-03-15", "N2"], ["PX03", "2026-04-01", "N2"], ["PX04", "2026-04-20", "N3"]], he) + chen("CTPHIEUXUAT", [["PX01", "S01", 50], ["PX01", "S06", 80], ["PX02", "S02", 40], ["PX02", "S03", 25], ["PX03", "S03", 20], ["PX04", "S04", 60], ["PX04", "S05", 30]], he) +
    chen("NHANVIEN", [["NV1", "Tôn Thất Khoa", null, 18000000], ["NV2", "Lưu Diễm My", "NV1", 11000000], ["NV3", "Ngô Đình Phát", "NV1", 9500000], ["NV4", "Hồ Bích Trâm", "NV2", 8200000]], he) + chen("PHUTRACH", [["NV2", "G1"], ["NV3", "G1"], ["NV3", "G2"], ["NV4", "G3"]], he) + xong(he); };
  const NGANHANG = (he) => mo(he, "NGANHANG") + `CREATE TABLE TAIKHOAN (
  SoTK INT PRIMARY KEY,
  ChuTK ${he === "ss" ? "NVARCHAR" : "VARCHAR"}(50) NOT NULL,
  SoDu DECIMAL(12,0) NOT NULL,
  CONSTRAINT CK_SoDu CHECK (SoDu >= 0)
);
` + chen("TAIKHOAN", [[1234, "Lâm Tố Như", 1000], [5678, "Phùng Gia Bách", 500]], he) + xong(he);
  root.DULIEU = { QLSV, NHASACH, NGANHANG, QLSV_BANG, mo, bang: { SV, GV, HP, LOP, DK }, bo2 };
})(typeof window !== "undefined" ? window : globalThis);
