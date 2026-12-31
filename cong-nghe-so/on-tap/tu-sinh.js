/* Câu tự sinh: đọc giấy phép Creative Commons và tính, đọc con số. Chỉ dùng ở trang ôn thi. */
(function () {
  "use strict";
  const { rand, pick } = CNS, { shuffle, vn } = UI;
  const GP = { "CC BY": [0, 0, 0], "CC BY-SA": [0, 0, 1], "CC BY-ND": [0, 1, 0], "CC BY-NC": [1, 0, 0], "CC BY-NC-SA": [1, 0, 1], "CC BY-NC-ND": [1, 1, 0] };
  const TP = ["Bức ảnh cầu ngói Thanh Toàn", "Bộ hình vẽ minh họa món Huế", "Bài viết về nghề làm nón", "Bản đồ các điểm ngập ở thành phố", "Bộ biểu tượng về nông sản", "Tranh lễ hội đua ghe"];
  /* [cách dùng, thương mại?, có chia sẻ bản sửa?, giấy phép của bản sửa hoặc null] */
  const DUNG = [
    ["đăng nguyên vẹn lên blog cá nhân không quảng cáo", 0, 0], ["in nguyên vẹn vào báo tường của lớp", 0, 0], ["chiếu nguyên vẹn trong giờ học ở trường", 0, 0], ["đổi định dạng tệp rồi đăng nguyên vẹn, không kinh doanh", 0, 0],
    ["in nguyên vẹn lên lịch để bán", 1, 0], ["đặt nguyên vẹn trong quảng cáo trả tiền", 1, 0], ["in nguyên vẹn lên bao bì hàng bán", 1, 0], ["đưa nguyên vẹn vào sách bán ở nhà sách", 1, 0],
    ["đổi màu, ghép thêm hình rồi phát miễn phí theo {L}", 0, 1, "L"], ["cắt ghép thành tranh mới, tặng bạn bè trên mạng theo {L}", 0, 1, "L"],
    ["sửa lại rồi in áo để bán, bản sửa theo {L}", 1, 1, "L"], ["chỉnh sửa làm mẫu bán trên mạng, bản sửa theo {L}", 1, 1, "L"],
    ["sửa lại, phát miễn phí nhưng ghi \"giữ mọi quyền\"", 0, 1, "ARR"], ["chỉnh sửa rồi phát miễn phí, đổi sang CC0", 0, 1, "CC0"],
    ["sửa lại rồi đưa vào khóa học thu phí, ghi \"giữ mọi quyền\"", 1, 1, "ARR"],
  ];
  /* Trả về danh sách điều kiện chặn; rỗng nghĩa là được phép (đã ghi công đủ) */
  function chan(L, u) {
    const [nc, nd, sa] = GP[L], r = [];
    if (nc && u[1]) r.push("NC"); if (nd && u[2]) r.push("ND"); if (sa && u[2] && u[3] !== "L") r.push("SA");
    /* Bản sửa đem đổi sang CC0 thì bỏ luôn điều kiện của người khác, không giấy phép CC nào cho */
    if (u[3] === "CC0") r.push("BY"); return r;
  }
  const chu = (u, L) => u[0].replace("{L}", L);
  const VI = { NC: "NC chặn vì việc dùng nhằm mục đích thương mại", ND: "ND chặn vì có chia sẻ bản đã sửa", SA: "SA đòi bản sửa theo đúng giấy phép cũ", BY: "phần của tác giả gốc vẫn đòi ghi công, bạn không thể tự bỏ" };
  function cc() {
    for (;;) {
      const L = pick(Object.keys(GP)), phu = rand(0, 1), ds = shuffle(DUNG.filter((u) => !(u[3] === "CC0" && L === "CC BY"))), T = ds.filter((u) => !chan(L, u).length), F = ds.filter((u) => chan(L, u).length);
      if (phu ? F.length < 1 || T.length < 3 : T.length < 1 || F.length < 3) continue;
      const o = (phu ? [F[0], ...T.slice(0, 3)] : [T[0], ...F.slice(0, 3)]), t = o.map((u) => chu(u, L)), l = t.map((x) => x.length);
      if (l[0] > Math.max(...l.slice(1)) && Math.random() > 0.2) continue;
      const vi = o.filter((u) => chan(L, u).length).map((u) => `cách "${chu(u, L).replace(/"/g, "“").replace(/“([^“]*)“/g, "“$1”")}": ${chan(L, u).map((c) => VI[c]).join("; ")}`);
      return { id: "s-cc", d: "d5", kieu: "mot", q: `${pick(TP)} mang giấy phép ${L}. Giả sử luôn ghi công đầy đủ, cách dùng nào ${phu ? "KHÔNG được phép" : "được phép"}?`, o: t, a: t[0], why: `${L}. ${vi.join(". ")}.${phu ? "" : " Cách còn lại không vướng điều kiện nào."}` };
    }
  }
  const n0 = (x) => vn(x, 0);
  const bon = (d, q, a, sai, why) => { const o = [a, ...new Set(sai.filter((x) => x !== a))].slice(0, 4); return o.length < 4 ? null : { id: "s-so", d, kieu: "mot", q, o, a, why }; };
  const SO = [
    () => { const a = rand(2, 9), k = rand(2, 5), b = a * k; return bon("d8", `Tờ rơi của một quán viết: "Số đơn giao tăng ${(k - 1) * 100}%". Tháng trước quán có ${a} đơn giao. Hiểu thế nào cho đúng?`, `Tháng này ${b} đơn, tăng thêm ${b - a} đơn`, [`Tháng này ${b + a} đơn, tăng thêm ${b} đơn`, `Tháng này ${a * (k - 1) || a} đơn, gấp ${k - 1} lần`, `Tháng này ${(k - 1) * 100 + a} đơn, tăng ${(k - 1) * 100} đơn`], `Tăng ${(k - 1) * 100}% nghĩa là gấp ${k} lần: ${a} thành ${b}. Phần trăm nghe lớn vì số ban đầu nhỏ.`); },
    () => { const a = pick([10, 20, 40, 50]), b = a + pick([2, 4, 5, 10]), r = ((b - a) / a) * 100; return bon("d8", `Tỉ lệ khách trả bằng mã QR tăng từ ${a}% lên ${b}%. Câu nào viết đúng?`, `Tăng ${b - a} điểm phần trăm, tức tăng ${n0(r)}% so với trước`, [`Tăng ${b - a}% so với trước, tức gần như chưa thay đổi gì`, `Tăng ${n0(r)} điểm phần trăm so với tỉ lệ cũ của quán`, `Tăng ${b}% so với trước, vì tỉ lệ mới đã là ${b}%`], `Hiệu của hai tỉ lệ là ${b - a} điểm phần trăm. So với mức cũ: ${b - a} chia ${a} bằng ${n0(r)}%.`); },
    () => { const g = rand(4, 9) * 5, l = rand(1, 2) * 5 + (g > 30 ? 5 : 0), c = l * rand(3, 9) * 100, v = g - l, s = c / l; return bon("d10", `Quầy bán món giá ${g} nghìn, chi phí mỗi phần ${v} nghìn, chi phí cố định ${n0(c / 1000 * 1000)} nghìn mỗi tháng. Bán bao nhiêu phần thì hòa vốn?`, `${n0(s)} phần`, [`${n0(Math.ceil(c / g))} phần`, `${n0(Math.ceil(c / v))} phần`, `${n0(s * 2)} phần`, `${n0(s + 100)} phần`], `Mỗi phần còn ${g} − ${v} = ${l} nghìn để trả chi phí cố định. ${n0(c)} : ${l} = ${n0(s)} phần.`); },
    () => { const N = pick([1000, 2000, 5000]), h = pick([5, 10, 20]), dg = ((N - h) / N) * 100; return bon("d2", `Trong ${n0(N)} đơn hàng có ${h} đơn giả. Một phần mềm luôn báo "đơn thật" cho mọi đơn. Nhận xét nào đúng?`, `Đúng ${vn(dg, 1)}% mà không bắt được đơn giả nào`, [`Đúng ${vn(dg, 1)}% nên đủ tốt để đưa vào dùng ngay`, `Đúng ${vn((h / N) * 100, 1)}% vì chỉ nhận ra được các đơn giả`, `Đúng 50% vì chỉ có hai khả năng là thật và giả`], `${n0(N - h)} đơn thật đều được báo đúng, nhưng thứ cần tìm thì sót hết. Phải hỏi: bắt được bao nhiêu trong ${h} đơn giả?`); },
    () => { const n = rand(8, 14), a = rand(6, 9), b = rand(6, 12) * 10, tb = (n * a + b) / (n + 1); return bon("d8", `Một xưởng có ${n} thợ lương ${a} triệu và một quản lý lương ${b} triệu. Tin tuyển dụng ghi "lương trung bình ${vn(tb, 1)} triệu". Con số nào nói đúng hơn về một người thợ?`, `Trung vị, ${a} triệu`, [`Trung bình, ${vn(tb, 1)} triệu`, `Lớn nhất, ${b} triệu`, `Khoảng chênh, ${b - a} triệu`], `Một mức lương ${b} triệu kéo trung bình lên. Xếp ${n + 1} người theo lương, người đứng giữa nhận ${a} triệu.`); },
    () => { const p = pick([25, 30, 40]), l = pick([8, 10, 12]), v = p - l, g = l / 2; return bon("d10", `Món bán ${p} nghìn, vốn ${v} nghìn. Quán giảm giá ${g} nghìn mỗi món. Muốn tổng lãi gộp như cũ thì phải bán gấp mấy lần?`, "Gấp 2 lần", [`Gấp ${vn(p / (p - g), 1)} lần`, "Gấp 1,5 lần", "Gấp 3 lần", "Gấp 4 lần"], `Lãi mỗi món từ ${l} nghìn còn ${l - g} nghìn, tức một nửa. Giá chỉ giảm ${n0((g / p) * 100)}% mà lãi giảm 50%.`); },
    () => { const a = rand(2, 5) * 100, ra = rand(4, 8), b = rand(2, 5) * 1000, rb = rand(1, 3), x = (a * ra) / 100, y = (b * rb) / 100; return y <= x ? null : bon("d8", `Chi nhánh A bán ${n0(a)} đơn, bị trả ${n0(x)} đơn. Chi nhánh B bán ${n0(b)} đơn, bị trả ${n0(y)} đơn. Nơi nào có vấn đề chất lượng lớn hơn?`, `A, vì tỉ lệ trả ${ra}% cao hơn ${rb}%`, [`B, vì bị trả nhiều hơn A ${n0(y - x)} đơn`, `B, vì tổng số đơn bán ra lớn hơn hẳn A`, `Bằng nhau, vì nơi nào cũng có hàng bị trả`], `A: ${n0(x)}/${n0(a)} = ${ra}%. B: ${n0(y)}/${n0(b)} = ${rb}%. Quy về tỉ lệ rồi mới so.`); },
    () => { const t = rand(6, 15) * 10, w = rand(2, 5) * 10; return t <= w ? null : bon("d2", `Mỗi trang tài liệu của bạn khoảng 500 token, công cụ AI chỉ giữ được ${w} nghìn token một lúc. Tài liệu dài ${t * 2} trang. Nên làm gì?`, "Chia tài liệu thành nhiều phần rồi hỏi từng phần", ["Dán cả tài liệu, vì nó tự giữ phần quan trọng", "Dán cả tài liệu và dặn nó đọc kỹ từ đầu", "Thu nhỏ cỡ chữ của tài liệu rồi hãy dán vào"], `${t * 2} trang là khoảng ${t} nghìn token, vượt mức ${w} nghìn. Phần tràn ra ngoài thì nó không thấy, dặn thế nào cũng vậy.`); },
  ];
  function so(d) {
    for (let i = 0; i < 200; i++) { const it = pick(SO)(); if (!it || (d && it.d !== d)) continue; const l = it.o.map((x) => x.length); if (l[0] > Math.max(...l.slice(1)) && Math.random() > 0.2) continue; return it; }
    return null;
  }
  window.TUSINH = { cc, so, GP, DUNG, TP, chan, chu, VI };
})();
