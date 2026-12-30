(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part } = UI, { rand, pick, esc, say, hat, kho, chep, tai, muc, vong } = CNS;
  const B = window.KPDL[20];
  chapter(20);
  const nay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  /* Đầu trang: cắt trục */
  part(function () {
    const el = $("#tr"), a = 500, b = 520; el.innerHTML = `<div></div><label class="f" for="tr-m">Trục đứng bắt đầu từ <output></output></label><input type="range" id="tr-m" min="0" max="495" step="5" value="0"><div class="say" aria-live="polite"></div>`;
    const go = () => { const m = +$("#tr-m").value, H = 130, h = (v) => ((v - m) / (540 - m)) * H, t = (b - m) / (a - m); $("output", el).textContent = m; el.firstChild.innerHTML = `<svg class="ve" viewBox="0 0 350 180" role="img" aria-label="Hai cột doanh thu"><path d="M48 150H335" stroke="#8b99b3"/><text x="40" y="154" text-anchor="end">${m}</text><rect x="85" y="${150 - h(a)}" width="80" height="${h(a)}" fill="#64728f"/><rect x="215" y="${150 - h(b)}" width="80" height="${h(b)}" fill="#96306f"/><text x="125" y="${144 - h(a)}" text-anchor="middle">500</text><text x="255" y="${144 - h(b)}" text-anchor="middle">520</text><text x="125" y="170" text-anchor="middle">Quý 1</text><text x="255" y="170" text-anchor="middle">Quý 2</text><text x="8" y="14">triệu đồng</text></svg>`; say($(".say", el), m ? `Cột quý 2 trông cao gấp ${vn(t, 2)} lần quý 1, trong khi số thật chỉ hơn 4%.` : "Trục bắt đầu từ 0: hai cột gần bằng nhau, đúng với thực tế.", t > 1.3 ? "no" : ""); };
    $("#tr-m").oninput = go; go();
  });

  /* Làm sạch */
  part(function () {
    const r = hat(5), R = Array.from({ length: 60 }, (_, i) => ({ i, that: Math.round((2400 + (i % 7 >= 5 ? 900 : 0) + (r() - 0.5) * 900) / 10) * 10 })); R.forEach((x) => (x.v = x.that));
    [8, 25, 41, 52].forEach((i) => (R[i].v = null)); [14, 37].forEach((i) => ((R[i].v = R[i].that * 10), (R[i].thua = 1)));
    const D = []; R.forEach((x) => { D.push(x); if ([5, 19, 30, 46].includes(x.i)) D.push({ ...x, trung: 1 }); });
    const ngay = (i) => { const d = new Date(2026, 2, 1 + i); return `${d.getDate()}/${d.getMonth() + 1}`; }, tb = (a) => a.reduce((s, x) => s + x, 0) / a.length, tv = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }, that = tb(R.map((x) => x.that));
    $("#ls-b").innerHTML = "<tr><th>Ngày</th><th>Doanh thu ghi trong sổ (nghìn đồng)</th><th>Vấn đề</th></tr>" + D.filter((x) => x.trung || x.v == null || x.thua).map((x) => `<tr><td>${ngay(x.i)}</td><td class="num">${x.v == null ? "" : vn(x.v)}</td><td>${x.trung ? "trùng dòng trên" : x.v == null ? "để trống" : "gấp mười lần những ngày bên cạnh"}</td></tr>`).join("");
    const go = () => {
      let L = D.filter((x) => !($("#ls-t").checked && x.trung)).map((x) => ({ ...x, v: $("#ls-s").checked && x.thua ? x.v / 10 : x.v })); const o = +$("#ls-o").value, m = tv(L.filter((x) => x.v != null).map((x) => x.v));
      L = o === 1 ? L.filter((x) => x.v != null) : L.map((x) => ({ ...x, v: x.v == null ? (o ? m : 0) : x.v })); const V = L.map((x) => x.v), t = tb(V), mx = Math.max(...V);
      $("#ls-k").innerHTML = `<span>Số dòng <b>${L.length}</b></span><span>Trung bình <b>${vn(t)}</b> nghìn đồng</span><span>Trung vị <b>${vn(tv(V))}</b></span>`;
      $("#ls-v").innerHTML = `<svg class="ve" viewBox="0 0 400 190" role="img" aria-label="Doanh thu từng ngày"><text x="10" y="16">nghìn đồng, cao nhất ${vn(mx)}</text>${L.map((x, i) => { const w = 380 / L.length, h = (x.v / mx) * 145; return `<rect x="${10 + i * w}" y="${172 - h}" width="${w - 1.2}" height="${Math.max(h, 1)}" fill="${x.v > 9000 ? "#d9701a" : x.trung ? "#64728f" : "#96306f"}"/>`; }).join("")}<text x="10" y="186">1/3</text><text x="390" y="186" text-anchor="end">29/4</text></svg>`;
      const s = ((t - that) / that) * 100; say($("#ls-n"), Math.abs(s) < 1.5 ? `Lệch ${vn(Math.abs(s), 1)}% so với sổ đúng. Báo cáo được, và nhớ ghi lại đã xử lý những gì.` : `Trung bình đang ${s > 0 ? "cao" : "thấp"} hơn sổ đúng ${vn(Math.abs(s), 1)}%. ${$("#ls-s").checked ? "" : "Hai ngày gõ thừa số 0 kéo lệch nhiều nhất. "}Trung vị thì ít bị kéo theo.`, Math.abs(s) < 1.5 ? "ok" : "no");
    };
    ["ls-t", "ls-s", "ls-o"].forEach((i) => ($("#" + i).onchange = go)); go();
  });
  /* Tìm dòng hỏng */
  function hong(n) {
    const T = [["Cà phê sữa", 25], ["Trà sen", 20], ["Chè hạt sen", 28], ["Bánh lọc", 35], ["Nước sấu", 18]], L = [];
    for (let i = 0; i < 8; i++) { const [m, g] = pick(T), q = rand(2, 30); L.push({ ma: 201 + i, ng: `${rand(1, 28)}/${rand(3, 5)}`, m, q, g, t: q * g, w: 0 }); }
    const K = shuffle([
      (x) => ((x.q = ""), "thiếu số lượng"), (x) => ((x.t = x.t * 10), "thành tiền gấp mười lần số lượng nhân đơn giá"), (x) => ((x.ng = pick(["31/4", "30/2", "15/13"])), "ngày không có thật"), (x) => ((x.q = -x.q), "số lượng âm"), (x) => ((x.g = x.g * 1000), "đơn giá ghi bằng đồng trong khi cả cột là nghìn đồng"),
    ]).slice(0, 2), vt = shuffle([...L.keys()]); K.forEach((f, i) => { const x = L[vt[i]]; x.w = f(x); });
    const g = L[vt[2]], c = { ...g, w: "trùng hoàn toàn với dòng khác" }; g.doi = 1; c.doi = 1; L.splice(rand(0, 8), 0, c);
    return { ve(k, xong) {
      k.innerHTML = `<p class="card-q">Bấm chọn những dòng có vấn đề. Đơn giá và thành tiền tính bằng nghìn đồng. Dòng trùng thì chọn một trong hai.</p><div class="scroll"><table class="nho"><tr><th></th><th>Mã đơn</th><th>Ngày</th><th>Món</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr>${L.map((x, i) => `<tr><td><input type="checkbox" data-i="${i}" aria-label="Dòng ${i + 1}, mã ${x.ma}" style="width:1.3rem;height:1.3rem"></td><td class="num">${x.ma}</td><td class="num">${x.ng}</td><td>${x.m}</td><td class="num">${x.q}</td><td class="num">${vn(x.g)}</td><td class="num">${vn(x.t)}</td></tr>`).join("")}</table></div><div class="row"><button class="btn main" type="button">Chấm</button></div>`;
      $(".btn", k).onclick = (e) => {
        const I = $$("input", k), ch = I.map((x) => x.checked), dk = L.map((x, i) => (x.doi ? i : -1)).filter((i) => i >= 0), dt = dk.filter((i) => ch[i]).length; let d = Math.min(1, dt), sai = 0;
        L.forEach((x, i) => { if (x.doi) return; if (x.w && ch[i]) d++; if (!x.w && ch[i]) sai++; }); I.forEach((x) => (x.disabled = true)); e.currentTarget.parentElement.hidden = true;
        xong(Math.max(0, (d - sai * 0.5) / 3), `<p>Tìm được ${d}/3 vấn đề${sai ? `, chọn nhầm ${sai} dòng` : ""}.</p><ul>${L.filter((x) => x.w).map((x) => `<li>Mã ${x.ma}: ${x.w}.</li>`).join("")}</ul>`, "dl-" + n);
      };
    } };
  }
  vong($("#g-donloi"), "donloi", "Có 3 bảng bán hàng, mỗi bảng 9 dòng và 3 vấn đề. Chọn nhầm dòng sạch thì bị trừ nửa phần.", () => [1, 2, 3].map(hong));
  deck($("#g-chonhinh"), "chonhinh", "Mỗi lượt có 8 câu hỏi. Chọn loại hình trả lời câu hỏi đó rõ nhất.", () => shuffle([B.DUONG, B.COTB, B.HIST, B.DIEM].flatMap((k) => draw("chonhinh", B.chonhinh.filter((q) => q.a === k), 2))), [B.DUONG, B.COTB, B.HIST, B.DIEM]);

  /* Biến gây nhiễu */
  part(function () {
    const r = hat(21), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()), D = Array.from({ length: 150 }, (_, i) => { const m = i % 3, t = [21, 28, 36][m] + (r() - 0.5) * 2; return { m, x: Math.max(3, 30 + (t - 20) * 6 + g() * 13), y: Math.max(0, 1 + (t - 20) * 0.62 + g() * 1.5) }; });
    const T = ["Tất cả các ngày", "Ngày mát", "Ngày ấm", "Ngày nóng"], M = ["#2563c9", "#d9701a", "#96306f"]; let c = 0;
    $("#nq-c").innerHTML = T.map((t) => `<button class="btn" type="button">${t}</button>`).join("");
    const go = () => {
      $$("#nq-c .btn").forEach((b, i) => { b.classList.toggle("main", i === c); b.setAttribute("aria-pressed", i === c); }); const L = c ? D.filter((d) => d.m === c - 1) : D, n = L.length, mx = L.reduce((s, d) => s + d.x, 0) / n, my = L.reduce((s, d) => s + d.y, 0) / n, sxy = L.reduce((s, d) => s + (d.x - mx) * (d.y - my), 0), R = sxy / Math.sqrt(L.reduce((s, d) => s + (d.x - mx) ** 2, 0) * L.reduce((s, d) => s + (d.y - my) ** 2, 0));
      $("#nq-v").innerHTML = `<svg class="ve" viewBox="0 0 400 250" role="img" aria-label="Biểu đồ điểm chè đá và say nắng"><path d="M40 20V212H390" fill="none" stroke="#8b99b3"/><text x="10" y="14">Ca say nắng mỗi ngày</text><text x="390" y="240" text-anchor="end">Số ly chè đá bán mỗi ngày</text><text x="34" y="216" text-anchor="end">0</text><text x="34" y="${212 - 150}" text-anchor="end">10</text>${[50, 100, 150].map((v) => `<text x="${40 + v * 2}" y="226" text-anchor="middle">${v}</text>`).join("")}${L.map((d) => `<circle cx="${Math.min(388, 40 + d.x * 2)}" cy="${212 - d.y * 15}" r="4.5" fill="${M[d.m]}" stroke="#fff"/>`).join("")}</svg>`;
      $("#nq-k").innerHTML = `<span>Số ngày <b>${n}</b></span><span>Hệ số tương quan <b>${vn(R, 2)}</b></span>`;
      say($("#nq-s"), c ? `Khi thời tiết gần như nhau, bán nhiều hay ít chè không còn liên quan rõ tới say nắng. Nóng mới là thứ đẩy cả hai.` : "Nhìn chung thì hai thứ đi cùng nhau rất chặt. Có nên cấm bán chè đá không? Lọc theo thời tiết trước đã.", c ? "ok" : "");
    };
    $$("#nq-c .btn").forEach((b, i) => (b.onclick = () => { c = i; go(); })); go();
  });
  deck($("#g-cac"), "cac", "Mỗi lượt có 9 việc trong một đồ án. Việc đó thuộc bước nào?", () => shuffle([B.C1, B.A, B.C2].flatMap((k) => draw("cac", B.cac.filter((q) => q.a === k), 3))), [B.C1, B.A, B.C2]);

  part(function () {
    const L = [["Biên bản họp", "Bạn là thư ký cuộc họp. Dưới đây là ghi chú thô của [cuộc họp nhóm ngày 12/5]. Lập biên bản gồm: việc đã chốt, việc cần làm (ai, hạn nào), điều chưa thống nhất. Chỉ dùng điều có trong ghi chú, chỗ nào không rõ thì ghi là chưa rõ."], ["Công thức bảng tính", "Bạn là người thành thạo Google Trang tính. Cột A là ngày, cột B là chi nhánh, cột C là doanh thu, dữ liệu từ dòng 2 đến 500. Viết công thức tính [tổng doanh thu chi nhánh Huế trong tháng 5/2026]. Giải thích từng phần và cho một ví dụ ba dòng để tôi thử."], ["Dàn ý trình chiếu", "Bạn là người huấn luyện thuyết trình. Người nghe là [hội đồng gồm ba giảng viên], thời gian 10 phút. Từ báo cáo tôi dán bên dưới, lập dàn ý 7 slide. Mỗi slide: một câu kết luận làm tiêu đề, tối đa ba ý, gợi ý một hình. Không thêm số liệu ngoài báo cáo."]];
    $("#vp").innerHTML = L.map((x) => `<div><b>${x[0]}</b><div class="ra">${x[1]}</div><button class="btn" type="button">Chép câu lệnh</button></div>`).join(""); $$("#vp .btn").forEach((b, i) => chep(b, () => L[i][1]));
  });
  part(function () {
    const go = () => { const [a, b, c, d] = ["a", "b", "c", "d"].map((k) => $("#ch-" + k).value.trim() || "[còn trống]"); $("#ch-r").textContent = `Thăm dò: Những yếu tố nào thường ảnh hưởng tới ${b} của ${a}? Cơ quan hay tổ chức nào có thu thập số liệu loại này ở Việt Nam?\n\nĐào sâu: Tìm số liệu về ${b} của ${a} tại ${c}, ${d}. Với mỗi con số, ghi tên tài liệu, cơ quan công bố, năm, số trang và đường dẫn. Không tìm thấy thì nói không tìm thấy.\n\nĐối chiếu: Các con số trên khác nhau ở đâu về cỡ mẫu, cách hỏi, thời điểm? Có nguồn nào chỉ nhắc lại nguồn khác không?`; };
    ["a", "b", "c", "d"].forEach((k) => ($("#ch-" + k).oninput = go)); go(); chep($("#ch-n"), () => $("#ch-r").textContent);
  });

  /* Tra Crossref */
  part(function () {
    let lan = 0;
    $("#cr-f").onsubmit = async (e) => {
      e.preventDefault(); const q = $("#cr-q").value.trim().slice(0, 300), s = $("#cr-s"), k = $("#cr-k"); if (!q) return; const n = ++lan, doi = (q.match(/10\.\d{4,9}\/\S+/) || [""])[0].replace(/[.,;)]+$/, ""); k.innerHTML = ""; s.textContent = "Đang tra Crossref.";
      try {
        const r = await fetch(doi ? `https://api.crossref.org/works/${encodeURIComponent(doi)}` : `https://api.crossref.org/works?rows=5&query.bibliographic=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(15000) }); if (n !== lan) return;
        if (r.status === 404) return void (s.textContent = "Crossref không có DOI này. Có thể nó được đăng ký ở nơi khác như DataCite, cũng có thể do AI bịa. Mở thử doi.org để biết chắc."); if (!r.ok) throw 0;
        const m = (await r.json()).message, L = doi ? [m] : m.items || [], ch = (x) => x.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim(), a = new Set(ch(q).split(" ")); let nhat = 0;
        k.innerHTML = L.map((x) => { const t = (x.title || ["Không có tên"])[0].replace(/<[^>]+>/g, ""), w = ch(t).split(" "), g = w.filter((y) => a.has(y)).length / Math.max(w.length, a.size); nhat = Math.max(nhat, g); const nam = ((x.issued || {})["date-parts"] || [[]])[0][0]; return `<li class="${!doi && g > 0.85 ? "r" : ""}"><b>${esc(t)}</b><small><a href="https://doi.org/${encodeURI(x.DOI).replace(/"/g, "%22")}" target="_blank" rel="noopener">${esc(x.DOI)}</a></small>${esc((x.author || []).slice(0, 3).map((y) => y.family || y.name || "").filter(Boolean).join(", "))}${(x.author || []).length > 3 ? " và cộng sự" : ""}${nam ? `, ${esc(nam)}` : ""}${(x["container-title"] || [])[0] ? `. ${esc(x["container-title"][0])}` : ""}</li>`; }).join("");
        s.textContent = !L.length ? "Không có kết quả nào." : doi ? "DOI có thật. So tên bài, tác giả, năm với những gì AI viết." : nhat > 0.85 ? "Có bài trùng tên. Mở ra đọc tóm tắt xem nó có nói đúng điều AI bảo không." : "Không bài nào trùng tên hẳn. Đây là những bài gần giống nhất, rất có thể AI đã ghép ra tên bài.";
      } catch (x) { if (n === lan) s.textContent = "Chưa kết nối được Crossref. Thử lại sau, hoặc tra tại search.crossref.org."; }
    };
  });
  deck($("#g-ketluan"), "ketluan", "Mỗi lượt có 8 kết luận. Có kết luận dùng được, đừng nghi ngờ tất cả.", () => shuffle([B.DUNG, B.NQ, B.MAU, B.NGUON].flatMap((k) => draw("ketluan", B.ketluan.filter((q) => q.a === k), 2))), [B.DUNG, B.NQ, B.MAU, B.NGUON]);

  /* Phát biểu vấn đề */
  part(function () {
    const I = [0, 1, 2, 3].map((i) => $("#vd-" + i)); kho.doc("vande", []).forEach((v, i) => I[i] && (I[i].value = v));
    const cau = () => { const v = I.map((x) => x.value.trim()); return v.some(Boolean) ? `${v[0] ? v[0][0].toUpperCase() + v[0].slice(1) : "[Ai]"} ${v[1] || "[gặp chuyện gì, đo bằng gì]"} ${v[2] || "[ở đâu, khi nào]"}${v[3] ? `, theo ${v[3]}` : ", theo [nguồn nào]"}.` : ""; };
    const go = () => { const v = I.map((x) => x.value.trim()); kho.ghi("vande", v); $("#vd-k").innerHTML = muc([["Đối tượng hẹp hơn \"mọi người\", \"giới trẻ\"", v[0].split(/\s+/).length >= 3 && !/mọi người|giới trẻ|khách hàng nói chung|tất cả/i.test(v[0])], ["Nỗi đau có con số", /\d/.test(v[1])], ["Có địa điểm và năm hoặc tháng", v[2].length > 5 && /\d/.test(v[2])], ["Bằng chứng nêu tên nguồn và thời điểm hoặc cỡ mẫu", v[3].length > 10 && /\d/.test(v[3]) && !/chatgpt|gemini|copilot|claude|\bAI\b/i.test(v[3])], ["Chưa nhắc tới giải pháp", !!v[1] && !/ứng dụng|app\b|website|chatbot|phần mềm/i.test(v.join(" "))]]); $("#vd-r").textContent = cau() || "Câu phát biểu sẽ hiện ở đây."; };
    I.forEach((x) => (x.oninput = go)); go(); chep($("#vd-c"), cau);
  });
  /* Hòa vốn */
  part(function () {
    const L = ["f", "n", "p", "v", "1", "2", "3"].map((k) => $("#hv-" + k)), M = ["#c2255c", "#d9701a", "#178a66"];
    const go = () => {
      const [f, n, p, v, a, b, c] = L.map((x) => Math.max(0, +x.value || 0)), g = p - v, S = [a, b, c], F = f * 1000, bang = $("#hv-b"), s = $("#hv-s");
      if (g <= 0 || !n) { $("#hv-g").innerHTML = bang.innerHTML = ""; return say(s, n ? "Giá bán không cao hơn chi phí một ly thì bán càng nhiều càng lỗ, không có điểm hòa vốn." : "Nhập số ngày bán.", "no"); }
      const hv = Math.ceil(F / g), hd = Math.ceil(F / g / n), mx = Math.max(hd * 1.5, ...S, 1) * 1.08, my = Math.max(F + mx * n * v, mx * n * p), X = (d) => 46 + (d / mx) * 340, Y = (t) => 200 - (t / my) * 170, lai = S.map((q) => (q * n * g - F) / 1000);
      $("#hv-g").innerHTML = `<svg class="ve" viewBox="0 0 400 242" role="img" aria-label="Hòa vốn ở ${hd} ly mỗi ngày"><path d="M46 20V200H390" fill="none" stroke="#8b99b3"/><path d="M${X(0)} ${Y(0)}L${X(mx)} ${Y(mx * n * p)}" stroke="#178a66" stroke-width="2.5"/><path d="M${X(0)} ${Y(F)}L${X(mx)} ${Y(F + mx * n * v)}" stroke="#96306f" stroke-width="2.5"/><path d="M${X(F / g / n)} ${Y((F / g) * p)}V200" stroke="#16233f" stroke-dasharray="4 3"/><circle cx="${X(F / g / n)}" cy="${Y((F / g) * p)}" r="5" fill="#16233f"/>${S.map((q, i) => `<circle cx="${X(q)}" cy="200" r="5" fill="${M[i]}"/>`).join("")}<text x="8" y="14">triệu đồng mỗi tháng</text><text x="40" y="204" text-anchor="end">0</text><text x="40" y="${Y(F) + 4}" text-anchor="end">${vn(f)}</text><text x="${X(F / g / n)}" y="218" text-anchor="middle">${vn(hd)}</text><text x="390" y="218" text-anchor="end">ly mỗi ngày</text><rect x="46" y="227" width="14" height="3" fill="#178a66"/><text x="66" y="234">doanh thu</text><rect x="150" y="227" width="14" height="3" fill="#96306f"/><text x="170" y="234">tổng chi phí</text></svg>`;
      bang.innerHTML = "<tr><th>Kịch bản</th><th>Ly mỗi ngày</th><th>Lãi mỗi tháng (triệu đồng)</th></tr>" + ["Xấu", "Vừa", "Tốt"].map((t, i) => `<tr><td>${t}</td><td class="num">${vn(S[i])}</td><td class="${lai[i] < 0 ? "na" : "num"}">${vn(lai[i], 1)}</td></tr>`).join("");
      say(s, `Hòa vốn ở ${vn(hv)} ly một tháng, khoảng ${vn(hd)} ly một ngày. ${lai[0] < 0 ? `Nếu gặp kịch bản xấu, mỗi tháng phải bù ${vn(-lai[0], 1)} triệu. Nhóm có sẵn tiền cho mấy tháng?` : "Kịch bản xấu vẫn không lỗ. Xem lại xem nó đã đủ xấu chưa, ví dụ tháng mưa hoặc tháng sinh viên nghỉ hè."}`, lai[0] < 0 ? "no" : "ok");
    };
    L.forEach((x) => (x.oninput = go)); go();
  });
  sheet($("#g-hoavon"), "hoavon", () => {
    const v = rand(8, 20), g = pick([10, 12, 15, 16, 20, 25]), p = v + g, n = pick([25, 28, 30]), hd = rand(30, 110), F = (hd * n * g) / 1000, q = hd + pick([-20, -15, -10, 10, 15, 20, 30]), m = pick(["ly cà phê", "suất chè", "phần cơm hộp"]);
    return { de: `<p>Một ${m} bán <b>${p}</b> nghìn đồng, nguyên liệu và bao bì hết <b>${v}</b> nghìn đồng. Chi phí cố định mỗi tháng <b>${vn(F, F % 1 ? 2 : 0)}</b> triệu đồng. Mỗi tháng bán <b>${n}</b> ngày. Lỗ thì ghi dấu trừ.</p>`,
      items: [{ id: "hv-gop", n: `Mỗi ${m} góp được bao nhiêu nghìn đồng`, v: g }, { id: "hv-ly", n: `Số ${m} hòa vốn mỗi tháng`, v: hd * n, d: 0 }, { id: "hv-ngay", n: "Tính ra mỗi ngày", v: hd, d: 0 }, { id: "hv-lai", n: `Bán ${q} mỗi ngày thì lãi hoặc lỗ bao nhiêu triệu đồng một tháng`, v: ((q - hd) * n * g) / 1000 }],
      why: `<p>Mỗi ${m} góp ${p} − ${v} = ${g} nghìn đồng. Hòa vốn: ${vn(F * 1000)} / ${g} = ${vn(hd * n)} một tháng, chia ${n} ngày được ${hd}. Bán ${q} mỗi ngày: ${q} × ${n} × ${g} − ${vn(F * 1000)} = ${vn((q - hd) * n * g)} nghìn đồng.</p>` };
  });

  /* Nhật ký */
  part(function () {
    const C = ["Ngày", "Công cụ", "Câu lệnh", "AI trả về", "Nhóm sửa gì", "Vì sao sửa"], I = C.map((_, i) => $("#nk-" + i)); let ds = kho.doc("nhatky", []); I[0].value = nay();
    const ve = () => { const ok = kho.ghi("nhatky", ds), thieu = ds.filter((d) => !d[4] || !d[5]).length; $("#nk-b").innerHTML = ds.length ? `<tr>${C.map((c) => `<th>${c}</th>`).join("")}<th></th></tr>` + ds.map((d, i) => `<tr>${d.map((x, k) => `<td>${esc(k ? x : x.split("-").reverse().join("/"))}</td>`).join("")}<td><button class="btn" type="button" data-i="${i}">Xóa</button></td></tr>`).join("") : ""; $$("#nk-b .btn").forEach((b) => (b.onclick = () => { ds.splice(+b.dataset.i, 1); ve(); })); say($("#nk-s"), !ok ? "Trình duyệt không cho lưu. Tải CSV trước khi đóng trang." : !ds.length ? "Chưa có dòng nào." : `${ds.length} lần dùng AI.${thieu ? ` ${thieu} lần chưa ghi sửa gì hoặc vì sao. Không sửa gì thì cũng ghi rõ đã kiểm bằng cách nào.` : ""}`, thieu ? "no" : ""); };
    $("#nk-f").onsubmit = (e) => { e.preventDefault(); const v = I.map((x) => x.value.trim()); if (!v[1] || !v[2]) return say($("#nk-s"), "Cần ít nhất tên công cụ và câu lệnh.", "no"); ds.push(v); I.slice(2).forEach((x) => (x.value = "")); ve(); I[2].focus(); };
    $("#nk-t").onclick = () => { if (ds.length) tai("NhatKyAI_" + nay() + ".csv", "\ufeff" + [C, ...ds].map((r) => r.map((x) => `"${String(x).replace(/^([=+@-])/, "'$1").replace(/"/g, '""')}"`).join(",")).join("\r\n"), "text/csv"); };
    $("#nk-x").onclick = (e) => { const b = e.currentTarget; if (!ds.length) return; if (!b.dataset.s) { b.dataset.s = 1; b.textContent = "Bấm lần nữa để xóa"; setTimeout(() => { delete b.dataset.s; b.textContent = "Xóa hết"; }, 4000); return; } ds = []; delete b.dataset.s; b.textContent = "Xóa hết"; ve(); }; ve();
  });
  part(() => Kanban.mount($("#kb")));

  /* Đồng hồ thuyết trình */
  part(function () {
    const P = [["Vấn đề của ai", 90], ["Giải pháp", 90], ["Khách hàng", 60], ["Số liệu có nguồn", 90], ["Dự toán ba kịch bản", 90], ["Đã làm việc với AI thế nào", 90], ["Lời đề nghị cụ thể", 90]], T = P.reduce((s, p) => s + p[1], 0), v = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; let t0 = 0, qua = 0, h = 0;
    $("#dg-l").innerHTML = P.map((p) => `<li>${p[0]} <span class="num">${v(p[1])}</span></li>`).join("");
    const ve = () => { const s = Math.floor(qua / 1000), c = T - s; $("#dg-g").textContent = c >= 0 ? v(c) : "Quá " + v(-c); let a = 0, i = 0; while (i < P.length - 1 && s >= a + P[i][1]) a += P[i++][1]; $$("#dg-l li").forEach((l, k) => (l.style.fontWeight = (h || qua) && k === i ? 600 : 400)); const g = $("#dg-p"), t = c < 0 ? "Hết giờ. Hội đồng sẽ cắt ở đây." : !qua ? "Đứng dậy nói thành tiếng, đừng đọc thầm." : `Phần ${i + 1}: ${P[i][0]}, còn ${v(a + P[i][1] - s)}`; if (g.textContent !== t) g.textContent = t; g.setAttribute("aria-live", "off"); };
    $("#dg-b").onclick = (e) => { const b = e.currentTarget; if (h) { clearInterval(h); h = 0; b.textContent = "Tiếp tục"; } else { t0 = Date.now() - qua; h = setInterval(() => { qua = Date.now() - t0; ve(); }, 250); b.textContent = "Tạm dừng"; } ve(); };
    $("#dg-x").onclick = () => { clearInterval(h); h = qua = 0; $("#dg-b").textContent = "Bắt đầu"; ve(); }; ve();
  });
  part(function () {
    const R = [["Phối hợp người và AI (C1, A, C2)", 35, "Xem lại nhật ký: có thấy được quyết định của người không?"], ["Kỹ thuật ra lệnh", 25, "Chọn ba câu lệnh tốt nhất, ghi rõ đã sửa từ bản đầu thế nào."], ["Kiểm chứng thông tin", 20, "Mỗi con số trên slide phải chỉ được trang trong tài liệu gốc."], ["Khả thi, đạo đức và trình bày", 20, "Tập đủ 10 phút, chuẩn bị câu trả lời cho kịch bản xấu."]];
    $("#rb-i").innerHTML = R.map((r, i) => `<label class="f" for="rb-${i}">${r[0]}, ${r[1]}% <output></output></label><input type="range" id="rb-${i}" min="0" max="10" step="0.5" value="6">`).join("");
    const go = () => { const v = R.map((_, i) => +$("#rb-" + i).value), d = v.reduce((s, x, i) => s + (x * R[i][1]) / 100, 0); $$("#rb-i output").forEach((o, i) => (o.textContent = vn(v[i], 1))); $("#rb-d").textContent = `${vn(d, 2)}/10`; const k = R.map((r, i) => [(10 - v[i]) * r[1], i]).sort((a, b) => b[0] - a[0])[0]; say($("#rb-s"), k[0] ? `Chỗ còn kéo điểm được nhiều nhất: ${R[k[1]][0].toLowerCase().replace("ai (c1, a, c2)", "AI (C1, A, C2)")}. ${R[k[1]][2]}` : "Mười điểm tuyệt đối. Nhờ một nhóm khác chấm thử xem sao."); }; $("#rb-i").oninput = go; go();
  });
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
