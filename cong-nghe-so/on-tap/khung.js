/* Khung ngân hàng ôn thi (chương ảo 29). Nạp trước các tệp câu hỏi, ở cả trang ôn thi và trang quản trị. */
(function () {
  "use strict";
  const K = (window.KPDL = window.KPDL || {});
  const N = (K[29] = {
    title: "Ôn thi cuối kỳ",
    acts: [
      { id: "thi", n: "Thi thử 60 câu, 75 phút" }, { id: "nhanh", n: "Đề ngắn 20 câu, 25 phút" }, { id: "dudang", n: "Đề đủ dạng 30 câu, 40 phút" },
      { id: "luyen", n: "Luyện theo phần" }, { id: "cc", n: "Phòng cấp phép Creative Commons" }, { id: "lc", n: "Ban liêm chính" },
      { id: "doan", n: "Một tuần của nhóm đồ án" }, { id: "dungsai", n: "Đúng hay sai trong 60 giây" }, { id: "ghep", n: "Nối đôi" },
    ],
    mot: [], nhieu: [], dien: [], ds: [], lcq: [],
    sinh: { "s-cc": "Câu tự sinh: đọc giấy phép CC", "s-so": "Câu tự sinh: tính và đọc con số", "g-cc": "Yêu cầu dùng tác phẩm CC (tự sinh)", "g-doan": "Tình huống đồ án", "g-ghep": "Cặp nối sai" },
  });
  /* p: phần; n: số câu lấy vào đề 60 câu; ch: chương nên xem lại */
  const PHAN = {
    d1: ["Dữ liệu và nguồn tin", 7, 1, "LT1"], d2: ["Hiểu cách AI làm việc", 7, 2, "LT2"], d3: ["Giao tiếp và hợp tác số", 6, 3, "LT3"], d4: ["Câu lệnh và sáng tạo nội dung", 6, 4, "LT4"],
    d5: ["Creative Commons và bản quyền", 7, 4, "LT4"], d6: ["An toàn, riêng tư, sức khỏe số", 6, 5, "LT5"], d7: ["Liêm chính và Thông tư 49", 7, 5, "LT5"],
    d8: ["Phân tích dữ liệu cùng AI", 5, 6, "LT7"], d9: ["Tìm hiểu thị trường và kiểm chứng", 5, 6, "LT8"], d10: ["Đồ án và ra quyết định", 4, 6, "LT9"],
  };
  const dem = {}, so = (d, t) => `${d}-${t}${(dem[d + t] = (dem[d + t] || 0) + 1)}`;
  /* {đúng|sai|sai} là ô chọn, [[đáp án|cách viết khác]] là ô gõ */
  const doan = (s) => s.split(/(\{[^}]+\}|\[\[[^\]]+\]\])/).filter(Boolean).map((x) => (x[0] === "{" ? { chon: x.slice(1, -1).split("|") } : x.startsWith("[[") ? { go: x.slice(2, -2).split("|") } : x));
  window.ONTHI = {
    PHAN, N,
    mot: (d, L, src, t) => L.forEach((r) => N.mot.push({ id: so(d, t || "m"), d, kieu: "mot", q: r[0], o: r[1], a: r[1][0], why: r[2] })),
    nhieu: (d, L) => L.forEach((r) => N.nhieu.push({ id: so(d, "n"), d, kieu: "nhieu", q: r[0], dung: r[1], sai: r[2], why: r[3] })),
    dien: (d, L) => L.forEach((r) => { const m = doan(r[0]); N.dien.push({ id: so(d, "c"), d, kieu: "dien", doan: m, q: m.map((x) => (typeof x === "string" ? x : "…")).join(""), why: r[1] }); }),
  };
})();
