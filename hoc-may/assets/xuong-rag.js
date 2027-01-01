/* Xưởng RAG: nạp tài liệu, cắt đoạn, tìm, ghép câu lệnh, gọi Gemini bằng khóa của người dùng, đo Hit@k, xuất code Python.
   Văn bản chỉ nằm trên trình duyệt. Chỉ khi bấm nút có chữ Gemini thì các đoạn mới gửi sang Google. Khóa không được lưu lại. */
UI.part(function () {
  "use strict";
  const { $, $$, vn } = UI, { esc, say, nut, truot, thanh, chep, tai } = CNS, KHO = "hm-xuong-rag";
  const MAU_LENH = "Bạn là trợ lý tra cứu tài liệu.\nChỉ dùng thông tin trong phần TÀI LIỆU để trả lời.\nTrả lời ngắn gọn bằng tiếng Việt, cuối mỗi ý ghi số đoạn đã dùng, ví dụ [1].\nNếu TÀI LIỆU không có thông tin, chỉ trả lời đúng một câu: \"Tài liệu không nêu nội dung này.\"";
  const THU = [["Nghỉ học bao nhiêu thì bị cấm thi?", "vắng quá 20% số tiết"], ["Em bị ốm không đi thi được thì phải làm sao?", "nộp đơn hoãn thi"], ["Muốn xin chấm lại bài thì tốn bao nhiêu tiền?", "Lệ phí là 50.000 đồng"], ["Mượn sách quá hạn bị phạt thế nào?", "bị phạt 2.000 đồng"], ["Thi IELTS năm ngoái còn dùng được không?", "còn hiệu lực trong 2 năm"]];
  let luu = {}; try { luu = JSON.parse(localStorage.getItem(KHO)) || {}; } catch (e) {}
  let kieu = luu.kieu || "dieu", cach = "bm", D = [], BM = null, TF = null, V = null, vc = "", bo = luu.bo || THU.map((x) => x.slice()), lenh = "", lay = [], san = false; const qv = new Map();
  const vb = $("#vb"), ld = $("#ld"), hoi = $("#hoi"), gon = (s) => s.replace(/\s+/g, " ").trim().toLowerCase().normalize("NFC");
  const ghi = () => { try { localStorage.setItem(KHO, JSON.stringify({ vb: vb.value.length < 4e5 ? vb.value : "", kieu, co: C(), ch: O(), k: K(), ld: ld.value, bo })); } catch (e) {} };

  /* 1. Nạp tệp */
  const mauVb = () => fetch("../du-lieu/quy-che-mau.txt").then((r) => r.text());
  async function docx(buf) {
    const d = new DataView(buf), n = buf.byteLength, u8 = new Uint8Array(buf); let e = n - 22; while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error("Tệp .docx không hợp lệ.");
    let p = d.getUint32(e + 16, true), so = d.getUint16(e + 10, true); const ten = new TextDecoder();
    while (so--) { const nl = d.getUint16(p + 28, true), t = ten.decode(u8.subarray(p + 46, p + 46 + nl)); if (t === "word/document.xml") { const kieuNen = d.getUint16(p + 10, true), co = d.getUint32(p + 20, true), o = d.getUint32(p + 42, true), s = o + 30 + d.getUint16(o + 26, true) + d.getUint16(o + 28, true), x = u8.slice(s, s + co); const xml = kieuNen ? await new Response(new Blob([x]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : ten.decode(x); return chuWord(new DOMParser().parseFromString(xml, "application/xml")); } p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true); }
    throw Error("Không thấy nội dung trong tệp .docx.");
  }
  function chuWord(x) { const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", doan = (p) => [...p.getElementsByTagNameNS(W, "*")].map((e) => (e.localName === "t" ? e.textContent : e.localName === "tab" && e.parentNode.localName === "r" ? " " : e.localName === "br" ? "\n" : "")).join(""), di = (n) => [...n.childNodes].flatMap((c) => (c.localName === "p" ? [doan(c)] : c.localName === "tbl" ? ["", ...[...c.childNodes].filter((r) => r.localName === "tr").map((r) => [...r.childNodes].filter((t) => t.localName === "tc").map((t) => di(t).join(" ").trim()).join(" | ")), ""] : c.localName === "sdt" || c.localName === "sdtContent" ? di(c) : [])); return di(x.getElementsByTagNameNS(W, "body")[0]).join("\n"); }
  async function pdf(buf, bao) {
    const L = await import("./pdf/pdf.js"); L.GlobalWorkerOptions.workerSrc = new URL("../assets/pdf/pdf-worker.js", location.href).href; const d = await L.getDocument({ data: buf }).promise, o = [];
    for (let i = 1; i <= d.numPages; i++) { bao(`Đang đọc trang ${i}/${d.numPages}.`); const t = await (await d.getPage(i)).getTextContent(); o.push(t.items.map((x) => x.str + (x.hasEOL ? "\n" : "")).join("")); } return o.join("\n");
  }
  $("#tep").onchange = async (e) => {
    const f = e.target.files[0], b = (t, c) => say($("#vb-s"), t, c); if (!f) return; b("Đang đọc tệp.");
    try { const n = f.name.toLowerCase(), t = n.endsWith(".pdf") ? await pdf(await f.arrayBuffer(), b) : n.endsWith(".docx") ? await docx(await f.arrayBuffer()) : /\.(txt|md|csv)$/.test(n) ? await f.text() : null;
      if (t === null) return b("Trang đọc được .txt, .md, .docx, .pdf. Tệp .doc cũ thì mở bằng Word rồi lưu lại thành .docx.", "no"); if (RAG.tach(t).length < 20) return b("Tệp gần như không có chữ. Nếu là PDF quét ảnh thì phải nhận dạng chữ (OCR) trước, ví dụ mở bằng Google Docs.", "no"); vb.value = t.replace(/\n{3,}/g, "\n\n").trim(); doi(); } catch (x) { console.error(x); b("Không đọc được tệp này. " + (x.message || ""), "no"); }
  };
  $("#mau").onclick = () => mauVb().then((t) => { vb.value = t; $("#tep").value = ""; bo = THU.map((x) => x.slice()); hoi.value = THU[0][0]; doi(); });

  /* 2. Cắt đoạn */
  const C = truot("co", (v) => v + " từ", () => doi()), O = truot("ch", (v) => v + " từ", () => doi()), K = truot("k", (v) => v, () => tim());
  function doi() {
    const ch = $("#ch"), max = Math.floor(C() / 20) * 10; if (O() > max) O.dat(max); ch.max = max; D = RAG.cat(vb.value, { kieu, co: C(), chong: O() }); BM = RAG.bm25(D.map((d) => d.chu)); TF = RAG.tfidf(D.map((d) => d.chu), 1); V = null; const n = D.map((d) => d.chu.split(/\s+/).length), tg = n.reduce((a, b) => a + b, 0);
    $("#tu").hidden = kieu !== "tu"; say($("#vb-s"), tg ? `${vn(RAG.tach(vb.value).length)} từ, ${vn(D.length)} đoạn.` : "Dán văn bản vào ô trên, chọn tệp, hoặc dùng quy chế mẫu.");
    say($("#cat-s"), !D.length ? "Chưa có đoạn nào." : `Đoạn ngắn nhất ${Math.min(...n)} từ, dài nhất ${Math.max(...n)} từ, trung bình ${vn(tg / n.length)} từ. ` + (Math.max(...n) > 500 ? "Có đoạn rất dài, nhiều ý dễ lẫn vào nhau. Thử cắt theo số từ." : D.length < 3 ? "Văn bản gần như chưa được cắt. Chọn cách khác." : ""), Math.max(0, ...n) > 500 || (D.length && D.length < 3) ? "no" : "");
    $("#cat-d").innerHTML = D.slice(0, 200).map((d, i) => `<div class="doan"><p class="num">Đoạn ${i + 1}, ${n[i]} từ</p><p>${d.lap ? `<span class="lap">${esc(d.chu.split(" ").slice(0, d.lap).join(" "))}</span> ${esc(d.chu.split(" ").slice(d.lap).join(" "))}` : esc(d.chu).replace(/\n/g, "<br>")}</p></div>`).join("") + (D.length > 200 ? `<p class="note">Còn ${D.length - 200} đoạn nữa không hiện ở đây nhưng vẫn được tìm.</p>` : ""); $("#dap").hidden = true; tim();
  }

  /* 3. Tìm */
  const diem = (q, c) => { const v = V && qv.get(vc + q); return c === "bm" ? BM(q) : c === "tf" ? TF(q) : !v ? null : c === "ve" ? V.map((x) => RAG.cosin(v, x)) : RAG.lai(BM(q), V.map((x) => RAG.cosin(v, x))); };
  function tim() {
    const q = hoi.value.trim(); $$("#cach .btn").forEach((b, i) => (b.disabled = i > 1 && !V)); let s = D.length && q ? diem(q, cach) : null, ct = ""; if (q && D.length && !s) { ct = "Câu hỏi này chưa có vector. Bấm Lập vector để tính, tạm thời tìm theo BM25. "; s = BM(q); }
    lay = s ? RAG.xepHang(s).slice(0, K()).filter((x) => x[1] > 0) : []; const m = new Set(RAG.tach(q));
    $("#tim-d").innerHTML = lay.map(([i, v], h) => `<div class="doan"><p class="num">[${h + 1}] đoạn ${i + 1}, điểm ${vn(v, cach === "lai" ? 4 : 2)}</p><p>${esc(D[i].chu).replace(/[\p{L}\p{N}]+/gu, (w) => (m.has(w.toLowerCase().normalize("NFC")) ? `<mark>${w}</mark>` : w)).replace(/\n/g, "<br>")}</p></div>`).join("");
    say($("#tim-s"), !D.length ? "Chưa có tài liệu." : !q ? "Gõ câu hỏi để tìm." : ct + (lay.length ? `Lấy ${lay.length} đoạn. Đọc thử: trong đó có đáp án không? Nếu không, mô hình nào cũng không trả lời đúng được.` : "Không đoạn nào có chữ trùng với câu hỏi. Thử hỏi bằng từ dùng trong tài liệu."), q && D.length && !lay.length ? "no" : "");
    lenh = `${ld.value.trim()}\n\nTÀI LIỆU:\n${lay.map(([i], h) => `[${h + 1}] ${D[i].chu}`).join("\n\n")}\n\nCÂU HỎI: ${q}`; $("#lenh").textContent = lenh; $("#lenh-s").textContent = `Khoảng ${vn(lenh.split(/\s+/).length)} từ.`; if (san) { thu(); ghi(); }
  }

  /* 4, 5. Gemini */
  const goi = async (mh, viec, body) => {
    const k = $("#khoa").value.trim(); if (!k) throw Error("Chưa nhập khóa API."); let r; try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mh)}:${viec}`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": k }, body: JSON.stringify(body) }); } catch (e) { throw Error("Không kết nối được tới Google. Kiểm tra mạng."); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(r.status === 429 ? "Hết lượt miễn phí trong phút này hoặc trong ngày. Đợi một lát rồi thử lại." : r.status === 404 ? `Không có mô hình tên "${mh}". Xem tên đang dùng ở trang Google AI Studio rồi sửa lại.` : /API key/i.test((j.error || {}).message || "") ? "Khóa API không đúng hoặc đã bị khóa." : `Google báo lỗi ${r.status}: ${(j.error || {}).message || ""}`); return j;
  };
  async function nhung(ds, kieuVb, bao) {
    const m = $("#mh-v").value.trim(), cu = /embedding-001/.test(m), o = []; for (let i = 0; i < ds.length; i += 50) { bao && bao(`Đang lập vector: ${Math.min(i + 50, ds.length)}/${ds.length} đoạn.`); const j = await goi(m, "batchEmbedContents", { requests: ds.slice(i, i + 50).map((t) => ({ model: "models/" + m, content: { parts: [{ text: cu ? t : kieuVb === "q" ? "task: search result | query: " + t : "title: none | text: " + t }] }, ...(cu ? { taskType: kieuVb === "q" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT" } : {}) })) }); o.push(...j.embeddings.map((e) => e.values)); } return o;
  }
  $("#lap").onclick = async (e) => {
    const b = e.currentTarget, s = (t, c) => say($("#gem-s"), t, c); if (!D.length) return s("Chưa có tài liệu.", "no"); if (D.length > 400) return s(`Có ${D.length} đoạn, nhiều quá cho bản miễn phí. Chia nhỏ tài liệu hoặc dùng mã Python ở mục 7.`, "no"); b.disabled = true;
    try { const doan = D, m = $("#mh-v").value.trim(), ds = [...new Set([hoi.value.trim(), ...bo.map((x) => x[0].trim())].filter(Boolean))]; const v = V && vc === m ? V : await nhung(D.map((d) => d.chu), "d", s), cau = ds.filter((q) => !qv.has(m + q)), w = cau.length ? await nhung(cau, "q") : []; if (doan === D) { V = v; vc = m; cau.forEach((q, i) => qv.set(m + q, w[i])); cach = "lai"; $$("#cach .btn")[3].disabled = false; $$("#cach .btn")[3].click(); s(`Đã có vector cho ${D.length} đoạn và ${ds.length} câu hỏi. Ở mục 3 và mục 6 đã dùng được tìm theo nghĩa và tìm lai.`, "ok"); } else s("Cách cắt đoạn vừa đổi trong lúc lập vector. Bấm lại.", "no"); } catch (x) { s(x.message, "no"); } b.disabled = false;
  };
  $("#goi").onclick = async (e) => {
    const b = e.currentTarget, s = (t, c) => say($("#gem-s"), t, c); if (!hoi.value.trim() || !D.length) return s("Cần có tài liệu và câu hỏi.", "no"); b.disabled = true; s("Mô hình đang trả lời.");
    try { const dung = lay.slice(), j = await goi($("#mh-t").value.trim(), "generateContent", { contents: [{ role: "user", parts: [{ text: lenh }] }] }), t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter((p) => p.text && !p.thought).map((p) => p.text).join("").trim(); if (!t) throw Error("Mô hình không trả về chữ nào" + ((j.promptFeedback || {}).blockReason ? ", câu lệnh bị bộ lọc chặn." : ". Thử lại hoặc đổi mô hình."));
      const so = [...new Set([...t.matchAll(/\[(\d+)\]/g)].map((x) => +x[1]))]; $("#dap").hidden = false; $("#dap").textContent = t; s(so.length ? `Câu trả lời dẫn đoạn ${so.map((x) => `[${x}]`).join(", ")}. ${so.some((x) => x > dung.length) ? "Có số đoạn không tồn tại, đây là dấu hiệu mô hình tự nghĩ ra nguồn." : "Đối chiếu lại với đoạn ở mục 3 trước khi tin."}` : "Câu trả lời không dẫn đoạn nào. Xem lại tài liệu có đáp án không.", so.some((x) => x > dung.length) ? "no" : ""); } catch (x) { s(x.message, "no"); } b.disabled = false;
  };

  /* 6. Bộ thử */
  const TEN = { bm: "BM25", tf: "TF-IDF", ve: "Vector", lai: "Tìm lai" };
  function thu() {
    const G = D.map((d) => gon(d.chu)), c = Object.keys(TEN).filter((k) => k === "bm" || k === "tf" || (V && bo.every((x) => qv.has(vc + x[0].trim())))), k = K(), H = bo.map(([q, t]) => { const co = gon(t) && G.some((g) => g.includes(gon(t))); return c.map((m) => { if (!co) return -1; const r = RAG.xepHang(diem(q.trim(), m)), h = r.findIndex(([i, v]) => v > 0 && G[i].includes(gon(t))); return h < 0 ? 99 : h + 1; }); }), L = H.filter((h) => h[0] !== -1);
    $("#thu-b").innerHTML = bo.length ? `<table class="so nho"><tr><th>Câu hỏi</th><th>Cụm chữ trong đáp án</th>${c.map((m) => `<th>${TEN[m]}</th>`).join("")}<th></th></tr>${bo.map(([q, t], i) => `<tr><td>${esc(q)}</td><td style="text-align:left">${esc(t) || "(không có đáp án)"}</td>${H[i].map((h) => `<td class="num" style="background:${h === -1 || h <= k ? "" : "#f9d9d3"}">${h === -1 ? (t ? "không thấy cụm này" : "") : h === 99 ? "trượt" : h}</td>`).join("")}<td><button class="btn" type="button" data-x="${i}" aria-label="Xóa câu này">Xóa</button></td></tr>`).join("")}</table>` : "";
    $$("#thu-b [data-x]").forEach((b) => (b.onclick = () => { bo.splice(+b.dataset.x, 1); tim(); })); $("#thu-k").innerHTML = L.length ? thanh(c.map((m, j) => { const n = L.filter((h) => h[j] <= k).length; return [TEN[m], n / L.length, `${n}/${L.length}`]; })) : "";
    say($("#thu-s"), !bo.length ? "Thêm câu hỏi thử của nhóm vào đây." : !L.length ? "Không tìm thấy cụm chữ nào của bộ thử trong tài liệu. Xóa các câu cũ rồi thêm câu theo tài liệu mới." : `Số trong bảng là hạng của đoạn có đáp án. Thanh trên là Hit@${k}. ` + (L.length < 10 ? "Bộ thử dưới 10 câu thì lệch một câu đã thay đổi kết quả nhiều, nên thêm câu." : "") + (H.some((h, i) => h[0] === -1 && bo[i][1]) ? " Có câu không thấy cụm chữ: cụm bị cắt đôi giữa hai đoạn, hoặc gõ khác tài liệu." : ""));
  }
  $("#them").onclick = () => { const q = $("#t-q").value.trim(), t = $("#t-d").value.trim(); if (!q) return $("#t-q").focus(); bo.push([q, t]); $("#t-q").value = $("#t-d").value = ""; tim(); $("#t-q").focus(); };

  /* 7. Xuất Python từ tệp rag_day_du.py */
  $("#xuat").onclick = async () => {
    const py = (s) => JSON.stringify(s), t = await fetch("../chuong-6/rag_day_du.py").then((r) => r.text()), dat = (s, a, b) => { if (!a.test(s)) throw Error("Mẫu Python đã đổi, chưa xuất được."); return s.replace(a, () => b); }; let s = t;
    s = dat(s, /^K = \d+ .*$/m, `K = ${K()}                      # số đoạn đưa vào câu lệnh`); s = dat(s, /^KIEU_CAT = "\w+"/m, `KIEU_CAT = "${kieu}"`); s = dat(s, /^CO, CHONG = \d+, \d+/m, `CO, CHONG = ${C()}, ${O()}`); s = dat(s, /^LOI_DAN = """[\s\S]*?"""/m, `LOI_DAN = ${py(ld.value.trim() + "\n")}`); s = dat(s, /^BO_THU = \[[\s\S]*?\n\]/m, `BO_THU = [\n${bo.filter((x) => x[1]).map((x) => `    (${py(x[0])}, ${py(x[1])}),`).join("\n")}\n]`); s = s.replaceAll("rag_day_du.py", "rag_cua_toi.py"); tai("rag_cua_toi.py", s, "text/x-python"); say($("#xuat-s"), "Đã tải rag_cua_toi.py. Đặt cạnh tệp tài liệu rồi chạy theo hướng dẫn ở đầu tệp.", "ok");
  };
  chep($("#chep"), () => lenh);

  ld.value = luu.ld || MAU_LENH; if (luu.co) C.dat(luu.co); if (luu.ch != null) O.dat(luu.ch); if (luu.k) K.dat(luu.k);
  nut($("#kieu"), [["dieu", "Theo Điều, Mục"], ["doan", "Theo đoạn văn"], ["tu", "Theo số từ"]], kieu, (v) => { kieu = v; if (san) doi(); });
  nut($("#cach"), [["bm", "Theo chữ (BM25)"], ["tf", "Theo chữ (TF-IDF)"], ["ve", "Theo nghĩa (vector)"], ["lai", "Tìm lai"]], cach, (v) => { cach = v; if (san) tim(); });
  let hen = 0; vb.oninput = () => { clearTimeout(hen); hen = setTimeout(doi, 350); }; hoi.oninput = ld.oninput = tim;
  hoi.value = bo.length ? bo[0][0] : ""; san = true; if (luu.vb) { vb.value = luu.vb; doi(); } else mauVb().then((t) => { vb.value = t; doi(); });
});
