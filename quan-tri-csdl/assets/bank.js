/* Hàm dựng ngân hàng câu hỏi, dùng cho cả trang chương và trang quản trị. */
window.CNSB = {
  cau: (t, ds) => ds.map((r, i) => ({ id: `${t}-${i + 1}`, q: r[0], o: r[1], a: r[1][0], why: r[2] })),
  loai: (t, ds) => ds.map((r, i) => ({ id: `${t}-${i + 1}`, a: r[0], q: r[1], why: r[2] })),
  /* Bài viết lệnh, chấm bằng cách chạy thử */
  bai: (t, ds) => ds.map((r, i) => ({ ...r, id: `${t}-${i + 1}`, q: r.de })),
};
