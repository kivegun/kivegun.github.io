/* Web này không hỏi họ tên, mã sinh viên và không gửi kết quả đi đâu. Điểm chỉ nằm trên trình duyệt của người học.
   ui.js dùng chung cần một người chơi nên đặt sẵn một người ẩn danh, không ghi vào phiên để các web môn khác không bị ảnh hưởng.
   Nạp sau store.js, trước ui.js. */
(function () {
  "use strict";
  const an = { name: "Người học", sid: "MAYNAY" };
  Player.cur = an;
  Player.set = Player.clear = function () { this.cur = an; };
  Store.add = function () {};
})();
