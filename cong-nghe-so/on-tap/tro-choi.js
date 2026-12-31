/* Năm trò chơi của tab ôn thi. */
(function () {
  "use strict";
  const { $, $$, vn, game, Score, shuffle, part } = UI, { esc, vong, pick, say } = CNS, N = KPDL[29], TS = TUSINH;
  const lay = (ds, n, ten) => UI.draw(ten, ds, n);

  /* Phòng cấp phép: xử ca, rồi chỉ ra điều kiện nào chặn */
  part(() => vong($("#g-cc"), "cc", "Bạn trực quầy bản quyền. Mỗi ca có một tác phẩm, giấy phép của nó và điều khách muốn làm. Khách luôn ghi công đầy đủ. Quyết định cho hay không, nếu không thì chỉ ra điều kiện nào chặn. Mỗi lượt 8 ca, ca tự sinh nên không lặp lại.", () => {
    const ca = [], co = new Set();
    for (let i = 0; ca.length < 8; i++) {
      const L = pick(Object.keys(TS.GP)), u = pick(TS.DUNG), c = TS.chan(L, u), k = L + u[0], cho = ca.filter((x) => !x.c.length).length;
      if (co.has(k) || (u[3] === "CC0") || (i < 500 && (c.length ? ca.length - cho >= 5 : cho >= 3))) continue;
      co.add(k); ca.push({ L, u, c, tp: pick(TS.TP) });
    }
    return shuffle(ca).map(({ L, u, c, tp }) => ({ ve(k, xong) {
      k.innerHTML = `<div class="phieu"><p><small>Tác phẩm</small>${esc(tp)}</p><p><small>Giấy phép</small><b class="gp">${L}</b></p><p><small>Khách muốn</small>${esc(TS.chu(u, L))}</p></div><div class="row"><button class="btn" type="button" data-v="1">Được phép</button><button class="btn" type="button" data-v="0">Không được</button></div><div class="buoc2"></div>`;
      const vi = `<p>${L}: ${c.length ? c.map((x) => TS.VI[x]).join("; ") + "." : `không điều kiện nào chặn.${u[1] ? " Giấy phép này không có NC nên được dùng để kinh doanh." : ""}${u[2] && L.includes("SA") ? " Bản sửa giữ đúng giấy phép nên SA cũng thỏa." : ""}`}</p>`;
      $$("[data-v]", k).forEach((b) => (b.onclick = () => {
        const v = +b.dataset.v; $$("[data-v]", k).forEach((x) => { x.disabled = true; }); b.setAttribute("aria-pressed", true);
        if (!!v !== !c.length) return xong(0, `<p>${c.length ? "Không được phép." : "Được phép."}</p>${vi}`, "g-cc");
        if (v) return xong(1, `<p>Đúng, được phép.</p>${vi}`, "g-cc");
        const h = $(".buoc2", k); h.innerHTML = `<p>Đúng, không được. Điều kiện nào chặn? Có thể có hơn một.</p><div class="row">${["BY", "NC", "ND", "SA"].map((x) => `<button class="btn" type="button" aria-pressed="false" data-c="${x}">${x}</button>`).join("")}<button class="btn main" type="button">Kết luận</button></div>`;
        const cs = $$("[data-c]", h); cs.forEach((x) => (x.onclick = () => x.setAttribute("aria-pressed", x.getAttribute("aria-pressed") !== "true")));
        $(".btn.main", h).onclick = (e) => {
          const s = cs.filter((x) => x.getAttribute("aria-pressed") === "true").map((x) => x.dataset.c), d = c.filter((x) => s.includes(x)).length, n = s.length - d;
          cs.forEach((x) => (x.disabled = true)); e.currentTarget.remove();
          const p = Math.max(0, (d - n) / c.length); xong(0.5 + p / 2, `<p>${p === 1 ? "Chỉ đúng điều kiện chặn." : "Đúng kết luận, chưa đúng lý do."}</p>${vi}`, "g-cc");
        };
      }));
    } }));
  }));

  /* Ban liêm chính */
  const DIEM = [["a", "Dùng công nghệ, AI để gian lận"], ["b", "Sao chép, đạo văn"], ["c", "Giả mạo, làm sai lệch dữ liệu"], ["d", "Nhờ làm hộ hoặc làm thay"], ["đ", "Không công bố khi có yêu cầu"], ["ok", "Không vi phạm"]];
  part(() => vong($("#g-lc"), "lc", "Bạn ngồi trong ban liêm chính của trường. Đọc từng ca, xếp vào điểm a đến đ khoản 2 Điều 10 Thông tư 49, hoặc kết luận không vi phạm. Xong thì chọn chi tiết quyết định. Mỗi lượt 8 ca.", () => {
    const ds = lay(N.lcq, N.lcq.length, "lc"), ra = []; ["a", "b", "c", "d", "đ", "ok"].forEach((v) => ra.push(ds.find((x) => x.v === v))); ds.forEach((x) => ra.length < 8 && !ra.includes(x) && ra.push(x));
    return shuffle(ra).map((c) => ({ ve(k, xong) {
      k.innerHTML = `<p class="card-q">${esc(c.q)}</p><div class="opts chu">${DIEM.map(([v, t]) => `<button class="btn" type="button" data-v="${v}"><i>${v === "ok" ? "✓" : v}</i><span>${t}</span></button>`).join("")}</div><div class="buoc2"></div>`;
      const ten = DIEM.find((x) => x[0] === c.v), kq = `<p>${c.v === "ok" ? "Không vi phạm" : `Điểm ${c.v}: ${ten[1].toLowerCase().replace("ai", "AI")}`}. ${esc(c.why)}</p>`;
      $$("[data-v]", k).forEach((b) => (b.onclick = () => {
        const d = b.dataset.v === c.v; $$("[data-v]", k).forEach((x) => { x.disabled = true; if (x.dataset.v === c.v) x.classList.add("right"); }); if (!d) b.classList.add("wrong");
        const h = $(".buoc2", k), o = shuffle(c.ct); h.innerHTML = `<p>${d ? "Xếp đúng." : "Chưa đúng."} Chi tiết nào quyết định kết luận?</p><div class="opts">${o.map((x) => `<button class="btn" type="button">${esc(x)}</button>`).join("")}</div>`;
        $$(".btn", h).forEach((x, i) => (x.onclick = () => { const e = o[i] === c.ct[0]; $$(".btn", h).forEach((y, j) => { y.disabled = true; if (o[j] === c.ct[0]) y.classList.add("right"); }); if (!e) x.classList.add("wrong"); xong(d * 0.6 + e * 0.4, kq, c.id); }));
        h.scrollIntoView({ block: "nearest" });
      }));
    } }));
  }));

  /* Một tuần của nhóm đồ án */
  part(() => {
    const el = $("#g-doan"), TT = ["Uy tín", "Thời gian", "An toàn dữ liệu"];
    const g = game("doan", function idle() {
      el.innerHTML = `<p>Bạn làm nhóm trưởng trong bảy ngày cuối trước buổi báo cáo. Mỗi ngày một chuyện, mỗi quyết định làm ba thước đo thay đổi. Để một thước về 0 thì đồ án khó cứu. Chơi lại sẽ gặp chuyện khác.</p><button class="btn main" type="button">Bắt đầu thứ Hai</button>`;
      $(".btn", el).onclick = () => {
        const V = [60, 60, 70], K = N.tuan.map((n, i) => { const j = N.tuanMuc.filter((m) => m.id.startsWith(`t${i + 1}-`)), c = UI.draw("doan", j, 1)[0]; return { n: n[0], id: c.id, t: n[1][+c.id.split("-")[1] - 1] }; });
        Score.save(); const kq = []; let i = 0;
        const do3 = (cu) => `<div class="do3">${TT.map((t, j) => `<div><span>${t}</span><i style="--w:${V[j]}%" class="${V[j] < 30 ? "y" : ""}"></i><b class="num">${V[j]}${cu && V[j] !== cu[j] ? ` (${V[j] > cu[j] ? "+" : "−"}${Math.abs(V[j] - cu[j])})` : ""}</b></div>`).join("")}</div>`;
        const ngay = () => {
          const c = K[i], o = shuffle(c.t[1]);
          el.innerHTML = `<div class="d3">${do3()}</div><h4>${c.n}</h4><p class="card-q">${esc(c.t[0])}</p><div class="opts">${o.map((x) => `<button class="btn" type="button">${esc(x[0])}</button>`).join("")}</div><div class="say" aria-live="polite" hidden></div><div class="row"><button class="btn main" type="button" data-n hidden></button></div>`;
          $$(".opts .btn", el).forEach((b, j) => (b.onclick = () => {
            const x = o[j], cu = V.slice(), hay = o.find((y) => y[1] === 1); x[2].forEach((v, m) => (V[m] = Math.max(0, Math.min(100, V[m] + v)))); kq.push([c.id, x[1]]);
            $$(".opts .btn", el).forEach((y, m) => { y.disabled = true; if (o[m] === hay) y.classList.add("right"); }); if (x !== hay) b.classList.add("wrong"); $(".d3", el).innerHTML = do3(cu);
            const s = $(".say", el); s.hidden = false; say(s, `<p>${esc(x[3])}</p>${x !== hay ? `<p>Nếu chọn "${esc(hay[0])}": ${esc(hay[3])}</p>` : ""}`, x[1] === 1 ? "ok" : "no");
            const n = $("[data-n]", el); n.hidden = false; n.textContent = i + 1 < K.length ? "Sang ngày tiếp theo" : "Vào buổi báo cáo"; n.onclick = () => (++i < K.length ? ngay() : het()); n.focus({ preventScroll: true });
          }));
        };
        const het = () => {
          const sc = (kq.reduce((a, x) => a + x[1], 0) / kq.length) * 10, k0 = V.findIndex((v) => v < 25);
          const loi = k0 === 0 ? "Hội đồng hỏi câu thứ hai là nhóm lúng túng. Uy tín mất dần từ những chỗ tưởng nhỏ trong tuần." : k0 === 1 ? "Bài có ý hay nhưng nộp thiếu phần. Nhóm hết thời gian vì phải sửa lại chuyện đáng lẽ làm đúng từ đầu." : k0 === 2 ? "Báo cáo ổn, nhưng cô Hoa phát hiện thông tin khách của quán bị đưa ra ngoài. Điểm số không bù được chuyện này." : sc >= 8.5 ? "Buổi báo cáo trôi chảy. Hội đồng hỏi khó, nhóm trả lời được vì nhóm thật sự đã làm." : "Nhóm qua được, với vài câu trả lời còn yếu. Xem lại những ngày chọn chưa tốt.";
          el.innerHTML = `${do3()}<p class="card-q">Bạn đạt ${vn(sc, 1)}/10 điểm.</p><p>${loi}</p><button class="btn main" type="button">Chơi lại tuần khác</button>`; $(".btn", el).onclick = g.start;
          Score.done("doan", { score: sc, ok: kq.filter((x) => x[1] === 1).length, total: kq.length, miss: kq.filter((x) => x[1] < 1).map((x) => x[0]) });
        };
        ngay();
      };
    });
  });

  /* Đúng hay sai trong 60 giây */
  part(() => {
    const el = $("#g-dungsai"); let h = 0;
    const g = game("dungsai", function idle() {
      clearInterval(h);
      el.innerHTML = `<p>Các nhận định dưới đây hay bị hiểu nhầm. Trong 60 giây trả lời càng nhiều càng tốt: đúng được 1 điểm, sai bị trừ 1 điểm, bỏ qua không mất gì. Đủ 15 điểm là 10/10.</p><button class="btn main" type="button">Bấm giờ</button>`;
      $(".btn", el).onclick = () => {
        const L = lay(N.ds, N.ds.length, "dungsai"), het = Date.now() + 6e4, kq = []; Score.save(); let i = 0, bq = 0;
        el.innerHTML = `<div class="track60"><i></i></div><p class="num"><b class="gs"></b> giây, <b class="ds"></b> điểm</p><p class="card-q cau"></p><div class="row ba"><button class="btn" type="button" data-v="1">Đúng</button><button class="btn" type="button" data-v="0">Sai</button><button class="btn" type="button" data-v="x">Bỏ qua</button></div><p class="note vua" aria-live="polite"></p>`;
        const diem = () => kq.reduce((a, x) => a + (x[1] ? 1 : -1), 0), ve = () => { $(".cau", el).textContent = L[i].q; $(".ds", el).textContent = vn(diem()); };
        const xong = () => {
          clearInterval(h); const d = Math.max(0, diem()), sc = Math.min(10, (d / 15) * 10), sai = kq.filter((x) => !x[1]);
          el.innerHTML = `<p class="card-q">${kq.filter((x) => x[1]).length} câu đúng, ${sai.length} câu sai, bỏ qua ${bq}. Bạn đạt ${vn(sc, 1)}/10 điểm.</p>${sai.length ? `<p>Những câu trả lời sai:</p><ul>${sai.map(([q]) => `<li>${esc(q.q)} <b>${q.a ? "Đúng" : "Sai"}</b>. ${esc(q.why)}</li>`).join("")}</ul>` : ""}<button class="btn main" type="button">Bấm giờ lại</button>`;
          $(".btn", el).onclick = g.start; Score.done("dungsai", { score: sc, ok: kq.length - sai.length, total: kq.length, miss: sai.map((x) => x[0].id).slice(0, 40) });
        };
        $$("[data-v]", el).forEach((b) => (b.onclick = () => {
          const q = L[i]; if (b.dataset.v === "x") { bq++; $(".vua", el).textContent = ""; } else { const d = (b.dataset.v === "1") === q.a; kq.push([q, d]); const v = $(".vua", el); v.textContent = (d ? "Đúng. " : "Nhầm. ") + q.why; v.className = "note vua " + (d ? "ok" : "no"); }
          if (++i >= L.length) xong(); else ve();
        }));
        const tik = () => { const c = $(".gs", el); if (!c) return clearInterval(h); const s = (het - Date.now()) / 1000; if (s <= 0) return xong(); c.textContent = Math.ceil(s); $(".track60 i", el).style.width = (s / 60) * 100 + "%"; };
        clearInterval(h); ve(); tik(); h = setInterval(tik, 200);
      };
    });
  });

  /* Nối đôi: chọn khái niệm rồi chọn tình huống */
  part(() => vong($("#g-ghep"), "ghep", "Chọn một khái niệm, rồi bấm vào tình huống hợp với nó. Mỗi bàn có bốn tình huống và năm khái niệm, tức là thừa một. Mỗi lượt ba bàn.", () => shuffle(N.bo).slice(0, 3).map((b) => ({ ve(k, xong) {
    const c = shuffle(b.cap.map((x, i) => ({ t: x[0], s: pick(x[1]), id: `${b.id}-${i + 1}` }))), R = shuffle(c.slice(0, 4)), L = shuffle(c), gan = R.map(() => null); let ch = null;
    k.innerHTML = `<p class="card-q">${b.ten}</p><div class="kn" role="group" aria-label="Khái niệm">${L.map((x) => `<button class="btn" type="button" aria-pressed="false">${x.t}</button>`).join("")}</div><div class="th">${R.map((x) => `<button type="button"><span>${esc(x.s)}</span><b></b></button>`).join("")}</div><div class="row"><button class="btn main" type="button" disabled>Chấm bàn này</button></div>`;
    const A = $$(".kn .btn", k), B = $$(".th button", k), m = $(".btn.main", k);
    const son = () => { A.forEach((a, i) => { a.setAttribute("aria-pressed", ch === i); a.classList.toggle("da-dung", gan.includes(i)); }); B.forEach((e, j) => { $("b", e).textContent = gan[j] == null ? "chưa nối" : L[gan[j]].t; e.classList.toggle("co", gan[j] != null); }); m.disabled = gan.includes(null); }; son();
    A.forEach((a, i) => (a.onclick = () => { ch = ch === i ? null : i; son(); }));
    B.forEach((e, j) => (e.onclick = () => { if (ch == null) gan[j] = null; else { const cu = gan.indexOf(ch); if (cu >= 0) gan[cu] = null; gan[j] = ch; ch = null; } son(); }));
    m.onclick = () => {
      let d = 0; const sai = []; B.forEach((e, j) => { const ok = L[gan[j]] === R[j]; d += ok; e.disabled = true; e.classList.add(ok ? "r" : "w"); if (!ok) { sai.push(R[j]); $("b", e).textContent = `${L[gan[j]].t}, đúng ra là ${R[j].t}`; } }); A.forEach((a) => (a.disabled = true)); m.parentElement.remove();
      xong(d / 4, `<p>Nối đúng ${d}/4.${sai.length ? "" : " Khái niệm thừa là " + L.find((x) => !R.includes(x)).t + "."}</p>`, sai.length ? sai[0].id : b.id);
    };
  } }))));

  part(() => UI.chapter(29));
})();
