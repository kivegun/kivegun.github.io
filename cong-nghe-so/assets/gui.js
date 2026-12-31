/* Bộ quy tắc của kho kết quả chỉ nhận số chương đến 20. Tab ôn thi mang số 29 ở phía trang web,
   khi gửi đi dùng chung chương 10 và ghi số chương vào tên hoạt động, ví dụ "29.thi". Nạp sau store.js. */
(function () {
  "use strict";
  const them = Store.add;
  Store.add = function (r) { return them.call(Store, r.ch > 20 ? { ...r, ch: 10, act: `${r.ch}.${r.act}`.slice(0, 30) } : r); };
})();
