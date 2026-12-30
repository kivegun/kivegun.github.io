/* Hình mở đầu trang chủ học phần: sửa số, đổi loại biểu đồ */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), T = ["T1", "T2", "T3", "T4", "T5", "T6"], v = [42, 55, 48, 71, 90, 63]; let t = "cot";
  const go = () => Chung.hinh($("#mo-h"), { type: t, cols: ["Tháng", "Khách"], rows: T.map((x, i) => [x, v[i]]), x: 0, ys: [1], o: { hl: t === "cot" ? T[v.indexOf(Math.max(...v))] : "", labels: true, legend: "an", grid: false, xl: " ", yl: " ", title: "" } }, { live: false, fit: 0.5 });
  $(".mo-so").innerHTML = T.map((x, i) => `<label>${x}<input type="number" min="0" max="999" value="${v[i]}" data-i="${i}"></label>`).join("");
  $(".mo-so").oninput = (e) => { const n = Math.max(0, Math.min(999, +e.target.value || 0)); v[e.target.dataset.i] = n; if (v.some((x) => x > 0)) go(); };
  document.querySelectorAll("#mo [data-t]").forEach((b) => (b.onclick = () => { t = b.dataset.t; document.querySelectorAll("#mo [data-t]").forEach((x) => x.setAttribute("aria-pressed", x === b)); go(); }));
  go();
})();
