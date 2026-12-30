/* Số liệu mẫu. Trừ bộ Anscombe (1973), mọi số liệu ở đây do máy sinh ra để luyện tập,
   không phải số liệu thật của đơn vị nào. */
(function () {
  "use strict";
  function rng(s) { return function () { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const rd = (x, d) => Math.round(x * 10 ** (d || 0)) / 10 ** (d || 0);
  const M = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"];

  const r1 = rng(7), diem = [];
  for (let i = 0; i < 45; i++) { const g = 2 + r1() * 16, l = i % 3; diem.push([rd(g, 1), Math.min(10, Math.max(1, rd(3.1 + 0.32 * g + l * 0.35 + gauss(r1) * 0.8, 1))), ["Lớp A", "Lớp B", "Lớp C"][l]]); }
  const r2 = rng(21), nam = [], CH = ["Đông Ba", "Vỹ Dạ", "An Cựu", "Bến Ngự"], g0 = [[120, 26, 41], [88, 34, 30], [64, 40, 22], [101, 12, 35]];
  for (let y = 2020; y <= 2026; y++) CH.forEach((c, i) => { const t = y - 2020, k = y === 2021 ? 0.72 : 1; nam.push([y, c, rd((g0[i][0] + g0[i][1] * t) * k + gauss(r2) * 6), rd((g0[i][2] + 6 * t) * k * 10) / 10, 6 + i * 2 + t]); });
  const r3 = rng(5), GIO = ["7h", "9h", "11h", "13h", "15h", "17h", "19h", "21h"], base = [30, 42, 38, 22, 35, 58, 74, 41];
  const nhiet = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"].map((d, i) => [d, ...base.map((b) => Math.max(5, rd(b * [0.8, 0.78, 0.85, 0.9, 1.1, 1.5, 1.42][i] + gauss(r3) * 4)))]);
  const mua = [96, 118, 104, 99, 112, 131, 142, 138, 92, 84, 88, 107], r4 = rng(9);
  const thang = M.map((m, i) => [m, rd(mua[i] * 0.86 + gauss(r4) * 3), rd(mua[i] + gauss(r4) * 3), rd(mua[i] * 1.13 + gauss(r4) * 3)]);

  const AX = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], A = [
    [AX, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]],
    [AX, [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74]],
    [AX, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]],
    [[8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89]]];

  const BO = {
    quy: { n: "Doanh thu 5 cửa hàng theo quý", cols: ["Cửa hàng", "Quý 1", "Quý 2", "Quý 3", "Quý 4"], rows: [["Đông Ba", 212, 245, 268, 301], ["Vỹ Dạ", 158, 172, 165, 204], ["An Cựu", 131, 128, 149, 162], ["Bến Ngự", 96, 118, 124, 119], ["Kim Long", 74, 81, 92, 110]], spec: { type: "cot", x: 0, ys: [1, 2, 3, 4], o: { title: "Doanh thu các cửa hàng theo quý", yl: "Triệu đồng" } } },
    thang: { n: "Lượt khách từng tháng, 3 năm", cols: ["Tháng", "Năm 2024", "Năm 2025", "Năm 2026"], rows: thang, spec: { type: "duong", x: 0, ys: [1, 2, 3], o: { title: "Lượt khách từng tháng", yl: "Nghìn lượt" } } },
    diem: { n: "Giờ tự học và điểm của 45 sinh viên", cols: ["Giờ tự học", "Điểm", "Lớp"], rows: diem, spec: { type: "diem", x: 0, ys: [1], group: 2, o: { title: "Giờ tự học mỗi tuần và điểm cuối kỳ", yl: "Điểm", xl: "Giờ tự học mỗi tuần" } } },
    nam: { n: "4 cửa hàng, 2020 đến 2026 (có biểu đồ động)", cols: ["Năm", "Cửa hàng", "Doanh thu", "Khách", "Nhân viên"], rows: nam, spec: { type: "thanh", x: 1, ys: [2], frame: 0, o: { title: "Doanh thu qua các năm", xl: "Triệu đồng" } } },
    nhiet: { n: "Khách theo thứ và khung giờ", cols: ["Thứ", ...GIO], rows: nhiet, spec: { type: "nhiet", x: 0, ys: [1, 2, 3, 4, 5, 6, 7, 8], o: { title: "Số khách theo thứ và khung giờ" } } },
    sanpham: { n: "Giá, lượng bán và lợi nhuận của 8 món", cols: ["Món", "Giá", "Lượng bán", "Lợi nhuận"], rows: [["Bún bò", 45, 920, 14], ["Cơm hến", 20, 640, 5], ["Bánh khoái", 35, 410, 6], ["Bánh bèo", 25, 730, 8], ["Chè bưởi", 18, 510, 3], ["Nem lụi", 60, 380, 9], ["Bánh nậm", 22, 460, 4], ["Vả trộn", 50, 190, 4]], spec: { type: "bong", x: 1, ys: [2], size: 3, o: { title: "Giá và lượng bán, kích thước là lợi nhuận", xl: "Giá (nghìn đồng)", yl: "Phần bán ra" } } },
    trong: { n: "Bảng trống, tự nhập", cols: ["Nhóm", "Giá trị"], rows: [["A", 10], ["B", 20], ["C", 15]], spec: { type: "cot", x: 0, ys: [1], o: { title: "" } } },
  };

  /* Mô hình hình sao cho phần Power BI: một bảng sự kiện, ba bảng chiều */
  const SP = [["SP1", "Nón lá", "Thủ công", 80], ["SP2", "Hoa giấy", "Thủ công", 45], ["SP3", "Tranh lụa", "Thủ công", 350], ["SP4", "Mè xửng", "Thực phẩm", 60], ["SP5", "Trà cung đình", "Thực phẩm", 120], ["SP6", "Tôm chua", "Thực phẩm", 95], ["SP7", "Áo dài", "Thời trang", 650], ["SP8", "Khăn lụa", "Thời trang", 220]].map(([MaSP, TenSP, NhomHang, DonGia]) => ({ MaSP, TenSP, NhomHang, DonGia }));
  const CHG = [["CH1", "Đông Ba", "Bắc sông Hương"], ["CH2", "Kim Long", "Bắc sông Hương"], ["CH3", "Vỹ Dạ", "Nam sông Hương"], ["CH4", "An Cựu", "Nam sông Hương"], ["CH5", "Bến Ngự", "Nam sông Hương"]].map(([MaCH, TenCH, KhuVuc]) => ({ MaCH, TenCH, KhuVuc }));
  const LICH = [], r5 = rng(2026);
  for (let y = 2025; y <= 2026; y++) for (let m = 1; m <= 12; m++) LICH.push({ MaThang: y * 100 + m, Nam: y, Quy: "Q" + Math.ceil(m / 3), Thang: m });
  const BH = []; let so = 1000;
  LICH.forEach((l) => { const n = Math.round(18 * (mua[l.Thang - 1] / 108) * (l.Nam === 2026 ? 1.22 : 1)); for (let i = 0; i < n; i++) { const s = SP[Math.floor(r5() ** 1.15 * 8)], c = CHG[Math.floor(r5() ** 1.35 * 5)], q = s.DonGia > 200 ? 1 + Math.floor(r5() * 2) : 1 + Math.floor(r5() * 8); BH.push({ SoHD: "HD" + ++so, MaThang: l.MaThang, MaSP: s.MaSP, MaCH: c.MaCH, MaKH: "KH" + (1 + Math.floor(r5() ** 1.6 * 90)), SoLuong: q, DoanhThu: q * s.DonGia, ChiPhi: Math.round(q * s.DonGia * (0.52 + r5() * 0.2)) }); } });

  /* Bảng phẳng để thực hành Python: banhang.csv */
  const sp = Object.fromEntries(SP.map((x) => [x.MaSP, x])), ch = Object.fromEntries(CHG.map((x) => [x.MaCH, x])), li = Object.fromEntries(LICH.map((x) => [x.MaThang, x]));
  const csv = () => "so_hd,nam,thang,cua_hang,khu_vuc,san_pham,nhom_hang,so_luong,doanh_thu,chi_phi\n" + BH.map((b) => [b.SoHD, li[b.MaThang].Nam, li[b.MaThang].Thang, ch[b.MaCH].TenCH, ch[b.MaCH].KhuVuc, sp[b.MaSP].TenSP, sp[b.MaSP].NhomHang, b.SoLuong, b.DoanhThu, b.ChiPhi].join(",")).join("\n") + "\n";
  window.DuLieu = { BO, ANSCOMBE: A, SAO: { BanHang: BH, SanPham: SP, CuaHang: CHG, Lich: LICH }, csv, rng, gauss };
})();
