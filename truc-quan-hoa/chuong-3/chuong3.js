(function () {
  "use strict";
  const { $, deck, chapter, draw, part } = UI, { pick, ve } = Chung, B = window.KPDL[13];
  chapter(13);

  /* Đầu trang: code gõ dần, hình hiện theo */
  part(function () {
    const h = $("#hero"), d = [96, 118, 104, 99, 112, 131], L = ["fig, ax = plt.subplots()", "ax.plot(thang, khach)", "ax.scatter(thang, khach)", 'ax.set_title("Lượt khách")', "ax.fill_between(thang, khach)"];
    h.innerHTML = '<pre class="go"></pre><div></div>'; let k = matchMedia("(prefers-reduced-motion:reduce)").matches ? 5 : 1;
    const go = () => { h.firstChild.innerHTML = May.tomau(L.slice(0, k).join("\n")); ve(h.lastChild, k < 2 ? [{ x: ["T1"], y: [100], mode: "markers", opacity: 0 }] : [{ x: ["T1", "T2", "T3", "T4", "T5", "T6"], y: d, mode: k > 2 ? "lines+markers" : "lines", line: { color: "#0b6e75", width: 3 }, marker: { size: 10, color: "#d9701a" }, fill: k > 4 ? "tozeroy" : "none", fillcolor: "rgba(11,110,117,.14)" }], { yaxis: { range: [80, 140] }, title: { text: k > 3 ? "Lượt khách" : "", font: { size: 15 } }, margin: { l: 40, r: 10, t: 34, b: 30 } }, 0.46, false); };
    go(); if (k === 1) { const t = setInterval(() => { if (document.hidden) return; k++; go(); if (k === 5) clearInterval(t); }, 1300); }
  });
  May.nap($("#nap"), $("#nap-tb"));
  $("#tai-csv").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + DuLieu.csv()], { type: "text/csv" })); a.download = "banhang.csv"; a.click(); };

  deck($("#g-thuvien"), "thuvien", `Mỗi lượt có 8 tình huống, rút từ ${B.thuvien.length}.`, () => draw("thuvien", B.thuvien, 8));
  deck($("#g-lenh"), "lenh", `Mỗi lượt có 8 câu, rút từ ${B.lenh.length}.`, () => draw("lenh", B.lenh, 8));

  /* ---- Bài chấm tự động ---- */
  const CHUNG = `
import pandas as pd, numpy as np
_d = pd.read_csv("banhang.csv")
axs = [a for f in figs for a in f.axes if a.get_label() != "<colorbar>"]
def cotcua(a):
    r = [p for p in a.patches if type(p).__name__ == "Rectangle" and p.get_width() and p.get_height()]
    if not r: return []
    ngang = len({round(p.get_height(), 6) for p in r}) == 1 and len({round(p.get_x(), 6) for p in r}) == 1 and len(r) > 1
    r = sorted(r, key=lambda p: -p.get_y() if ngang else p.get_x())
    v = [p.get_width() if ngang else p.get_height() for p in r]
    return v if not (ngang and a.yaxis_inverted()) else v[::-1]
def tile(a, b):
    a, b = np.array(a, float), np.array(b, float)
    if len(a) != len(b) or not len(a) or not a.any(): return False
    k = b.sum() / a.sum()
    return bool(np.allclose(a * k, b, rtol=.005) and any(abs(k / m - 1) < .005 for m in (1, 1000, 1e6, 1e-3)))
def ten(a): return bool(a.get_title().strip() or a.get_title(loc="left").strip() or a.get_title(loc="right").strip() or (a.figure._suptitle and a.figure._suptitle.get_text().strip()))
`;
  const NHOM = [["cua_hang", "cửa hàng"], ["san_pham", "sản phẩm"], ["nhom_hang", "nhóm hàng"]], SO = [["doanh_thu", "doanh thu", "Nghìn đồng"], ["chi_phi", "chi phí", "Nghìn đồng"], ["so_luong", "số lượng bán", "Sản phẩm"]];
  May.bai($("#g-cot"), "cot", () => {
    const [c, ct] = pick(NHOM), [s, st, dv] = pick(SO), n = pick([2025, 2026]);
    return { id: "cot", de: `<p>Vẽ biểu đồ cột (đứng hoặc ngang) cho biết tổng <b>${st}</b> của từng <b>${ct}</b> trong năm <b>${n}</b>. Cột xếp <b>giảm dần</b>, có tiêu đề và tên trục giá trị kèm đơn vị (${dv.toLowerCase()}).</p>`,
      code: `import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("banhang.csv")\nd = df[df["nam"] == ${n}]\n\n# 1. Cộng ${s} theo ${c} rồi xếp giảm dần\nbang = ...\n\n# 2. Vẽ cột\nfig, ax = plt.subplots(figsize=(8, 4.5))\n\n\nplt.show()\n`,
      cham: `${CHUNG}
dung = _d[_d.nam == ${n}].groupby("${c}")["${s}"].sum().sort_values(ascending=False).tolist()
a = next((x for x in axs if len(cotcua(x)) == len(dung)), None); v = cotcua(a) if a else []
ngang = a is not None and len({round(p.get_y(), 6) for p in a.patches}) > 1
gt = a is not None and (a.get_xlabel() if ngang else a.get_ylabel()).strip()
kq = [("Có biểu đồ cột với đủ " + str(len(dung)) + " cột", a is not None), ("Tổng của từng nhóm đúng, chỉ tính năm ${n}", bool(v) and tile(sorted(v), sorted(dung))), ("Cột xếp giảm dần", bool(v) and (v == sorted(v, reverse=True) or (ngang and v == sorted(v)))), ("Có tiêu đề", a is not None and ten(a)), ("Có tên trục giá trị", bool(gt))]`,
      giai: `bang = d.groupby("${c}")["${s}"].sum().sort_values(ascending=False)\nfig, ax = plt.subplots(figsize=(8, 4.5))\nax.bar(bang.index, bang.values)\nax.set_title(f"{bang.index[0]} đứng đầu về ${st} năm ${n}")\nax.set_ylabel("${dv}")\nplt.show()` };
  });
  May.bai($("#g-duong"), "duong", () => {
    const [s, st, dv] = pick(SO), k = pick(["Đông Ba", "Vỹ Dạ", "An Cựu", "Kim Long", "Bến Ngự", ""]);
    const loc = k ? `\ndf = df[df["cua_hang"] == "${k}"]` : "";
    return { id: "duong", de: `<p>Vẽ <b>${st}</b> theo 12 tháng của ${k ? `cửa hàng <b>${k}</b>` : "<b>cả 5 cửa hàng cộng lại</b>"}. Hai năm là <b>hai đường</b> trên cùng một vùng vẽ, có chú giải, tiêu đề và tên hai trục.</p>`,
      code: `import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("banhang.csv")${loc}\n\nfig, ax = plt.subplots(figsize=(8, 4.5))\nfor nam in [2025, 2026]:\n    theo_thang = df[df["nam"] == nam].groupby("thang")["${s}"].sum()\n    # Vẽ một đường cho năm này, nhớ đặt label\n\n\nplt.show()\n`,
      cham: `${CHUNG}
${k ? `_d = _d[_d.cua_hang == "${k}"]` : ""}
dung = [_d[_d.nam == n].groupby("thang")["${s}"].sum() for n in (2025, 2026)]
a = max(axs, key=lambda x: len(x.get_lines()), default=None); L = [l for l in a.get_lines() if len(l.get_xdata()) > 2] if a is not None else []
def khop(l, t): return tile(l.get_ydata(), t.values)
kq = [("Có đúng hai đường trên một vùng vẽ", len(L) == 2), ("Mỗi đường đủ các tháng có bán hàng", len(L) == 2 and sorted(len(l.get_ydata()) for l in L) == sorted(map(len, dung))), ("Số liệu từng tháng đúng", len(L) == 2 and ((khop(L[0], dung[0]) and khop(L[1], dung[1])) or (khop(L[0], dung[1]) and khop(L[1], dung[0])))), ("Chú giải cho biết đường nào là năm nào", a is not None and a.get_legend() is not None and all(any(n in t.get_text() for t in a.get_legend().get_texts()) for n in ("2025", "2026"))), ("Có tiêu đề và tên hai trục", a is not None and ten(a) and bool(a.get_xlabel().strip()) and bool(a.get_ylabel().strip()))]`,
      giai: `    ax.plot(theo_thang.index, theo_thang.values, marker="o", label=str(nam))\nax.legend()\nax.set_title("${st[0].toUpperCase() + st.slice(1)} theo tháng${k ? ", cửa hàng " + k : ""}")\nax.set_xlabel("Tháng")\nax.set_ylabel("${dv}")\nplt.show()` };
  });
  May.bai($("#g-sua"), "sua", () => {
    const D = "import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv(\"banhang.csv\")\n";
    const m = pick([
      { mo: "Code dưới đây phải vẽ tổng doanh thu theo khu vực, có ghi tên trục dọc.", c: D + "bang = df.groupby(\"khu_vuc\")[\"Doanh_thu\"].sum()\n\nfig, ax = plt.subplots()\nax.bar(bang.index, bang.value)\nax.ylabel(\"Nghìn đồng\")\nplt.show()\n", v: `_d.groupby("khu_vuc")["doanh_thu"].sum()`, t: "Trục dọc có tên", f: "bool(a.get_ylabel().strip())", g: "bang = df.groupby(\"khu_vuc\")[\"doanh_thu\"].sum()\nax.bar(bang.index, bang.values)\nax.set_ylabel(\"Nghìn đồng\")" },
      { mo: "Code dưới đây phải vẽ tổng doanh thu 12 tháng của năm 2026 bằng đường, có tiêu đề.", c: D + "d = df[df[\"nam\"] = 2026]\ntheo_thang = d.groupby(\"thang\")[\"doanh_thu\"].sum()\n\nfig, ax = plt.subplots()\nax.plot(range(1, 12), theo_thang.values, marker=\"o\")\nax.title(\"Doanh thu năm 2026\")\nplt.show()\n", v: `_d[_d.nam == 2026].groupby("thang")["doanh_thu"].sum()`, t: "Có tiêu đề", f: "ten(a)", g: "d = df[df[\"nam\"] == 2026]\nax.plot(range(1, 13), theo_thang.values, marker=\"o\")   # range không lấy số cuối\nax.set_title(\"Doanh thu năm 2026\")" },
      { mo: "Code dưới đây phải vẽ số lượng bán theo nhóm hàng bằng thanh ngang, có chú giải \"Số lượng\".", c: D + "bang = df.groupby(\"nhom_hang\")[\"so_luong\"].sum\n\nfig, ax = plt.subplots()\nax.barh(bang.index, bang.values)\nax.legend()\nplt.show(\n", v: `_d.groupby("nhom_hang")["so_luong"].sum()`, t: "Chú giải có chữ Số lượng", f: `a.get_legend() is not None and any("lượng" in t.get_text().lower() for t in a.get_legend().get_texts())`, g: "bang = df.groupby(\"nhom_hang\")[\"so_luong\"].sum()\nax.barh(bang.index, bang.values, label=\"Số lượng\")\nax.legend()\nplt.show()" },
    ]);
    return { id: "sua", de: `<p>${m.mo} Có ba lỗi. Chạy thử, đọc thông báo lỗi, sửa rồi chạy lại.</p>`, code: m.c, cham: `${CHUNG}
dung = ${m.v}.tolist()
a = axs[0] if axs else None
v = [] if a is None else (list(a.get_lines()[0].get_ydata()) if a.get_lines() else cotcua(a))
kq = [("Code chạy hết, không báo lỗi", loi is None and bool(figs)), ("Có vẽ ra hình", bool(v)), ("Số liệu trên hình đúng", tile(sorted(v), sorted(dung))), ("${m.t}", a is not None and bool(v) and (${m.f}))]`, giai: m.g };
  });
  May.bai($("#g-chuthich"), "chuthich", () => {
    const n = pick([2025, 2026]), [s, st, dv] = pick(SO);
    return { id: "ct", de: `<p>Đường ${st} theo tháng năm ${n} đã vẽ sẵn. Hãy <b>tìm tháng cao nhất bằng code</b>, dùng <code>ax.annotate</code> có mũi tên chỉ đúng điểm đó, rồi thêm tiêu đề và tên hai trục.</p>`,
      code: `import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("banhang.csv")\nd = df[df["nam"] == ${n}].groupby("thang")["${s}"].sum()\n\nfig, ax = plt.subplots(figsize=(8, 4.5))\nax.plot(d.index, d.values, marker="o")\nax.set_ylim(0, d.max() * 1.25)\n\nthang_max = d.idxmax()   # tháng có giá trị lớn nhất\ncao_nhat = d.max()\n\n\nplt.show()\n`,
      cham: `${CHUNG}
from matplotlib.text import Annotation
t = _d[_d.nam == ${n}].groupby("thang")["${s}"].sum(); a = axs[0] if axs else None
an = [c for c in a.get_children() if isinstance(c, Annotation) and c.get_text().strip()] if a is not None else []
tr = [c for c in an if np.allclose([float(c.xy[0]), float(c.xy[1])], [t.idxmax(), t.max()], rtol=.02, atol=.1)]
kq = [("Có dùng annotate với chữ", bool(an)), ("Chỉ đúng tháng " + str(t.idxmax()), bool(tr)), ("Có mũi tên", any(c.arrow_patch is not None for c in (tr or an))), ("Có tiêu đề và tên hai trục", a is not None and ten(a) and bool(a.get_xlabel().strip()) and bool(a.get_ylabel().strip()))]`,
      giai: `ax.annotate(f"Cao nhất: {cao_nhat:,.0f}", xy=(thang_max, cao_nhat),\n            xytext=(thang_max - 3, cao_nhat * 1.12),\n            arrowprops={"arrowstyle": "->"})\nax.set_title(f"Tháng {thang_max} có ${st} cao nhất năm ${n}")\nax.set_xlabel("Tháng")\nax.set_ylabel("${dv}")\nplt.show()` };
  });
  May.bai($("#g-dash"), "dash", () => {
    const n = pick([2025, 2026]);
    return { id: "dash", de: `<p>Dựng một dashboard <b>2 x 2</b> cho năm ${n}. Dùng <b>ít nhất ba loại</b> trong số cột, đường, tròn, phân tán, histogram, hộp, bản đồ nhiệt. Mỗi vùng có tiêu đề riêng, cả hình có tiêu đề chung, chữ không đè nhau. Chọn gì để vẽ là quyền của bạn.</p>`,
      code: `import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_csv("banhang.csv")\nd = df[df["nam"] == ${n}]\n\nfig, ax = plt.subplots(2, 2, figsize=(11, 7))\n\ntheo_thang = d.groupby("thang")["doanh_thu"].sum()\nax[0, 0].plot(theo_thang.index, theo_thang.values, marker="o")\nax[0, 0].set_title("Doanh thu theo tháng")\n\n# Vẽ tiếp vào ax[0, 1], ax[1, 0], ax[1, 1]\n\n\nplt.show()\n`,
      cham: `${CHUNG}
A = [a for a in axs if a.has_data() or a.patches]
def loai(a):
    s = set()
    if any(type(p).__name__ == "Wedge" for p in a.patches): s.add("tron")
    if a.images or any(type(c).__name__ in ("QuadMesh", "PolyQuadMesh") for c in a.collections): s.add("nhiet")
    if any(type(c).__name__ == "PathCollection" for c in a.collections): s.add("diem")
    nb = sum(type(l).__name__ == "Line2D" for l in a.get_lines())
    r = [p for p in a.patches if type(p).__name__ == "Rectangle"]
    if r: s.add("hist" if len(r) > 1 and abs(r[0].get_x() + r[0].get_width() - r[1].get_x()) < 1e-6 else "cot")
    elif nb >= 5 and any(len(set(map(float, l.get_xdata()))) == 1 for l in a.get_lines()): s.add("hop")
    elif nb: s.add("duong")
    return s
L = set().union(*[loai(a) for a in A]) if A else set()
de = True
if A:
    f = A[0].figure; f.canvas.draw(); r = f.canvas.get_renderer()
    B = [a.get_tightbbox(r) for a in f.axes if a in A]
    def giao(p, q): return min(p.x1, q.x1) - max(p.x0, q.x0) > 2 and min(p.y1, q.y1) - max(p.y0, q.y0) > 2
    de = any(giao(B[i], B[j]) for i in range(len(B)) for j in range(i))
    if f._suptitle: de = de or any(giao(f._suptitle.get_window_extent(r), b) for b in B)
kq = [("Có ít nhất bốn vùng vẽ có dữ liệu", len(A) >= 4), ("Dùng ít nhất ba loại biểu đồ", len(L) >= 3), ("Vùng nào cũng có tiêu đề riêng", len(A) >= 4 and all((a.get_title() + a.get_title(loc="left") + a.get_title(loc="right")).strip() for a in A)), ("Có tiêu đề chung (suptitle)", bool(A) and A[0].figure._suptitle is not None and bool(A[0].figure._suptitle.get_text().strip())), ("Các vùng vẽ không đè chữ lên nhau", len(A) >= 4 and not de)]`,
      giai: `ch = d.groupby("cua_hang")["doanh_thu"].sum().sort_values()\nax[0, 1].barh(ch.index, ch.values)\nax[0, 1].set_title("Doanh thu theo cửa hàng")\nnh = d.groupby("nhom_hang")["doanh_thu"].sum()\nax[1, 0].pie(nh.values, labels=nh.index, autopct="%.0f%%")\nax[1, 0].set_title("Tỉ trọng nhóm hàng")\nax[1, 1].hist(d["doanh_thu"], bins=15)\nax[1, 1].set_title("Giá trị từng hóa đơn")\nfig.suptitle("Tình hình bán hàng năm ${n}")\nfig.tight_layout()\nplt.show()` };
  });
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
