(function () {
  "use strict";
  const { $, vn, Plot, Score, game, deck, chapter, draw, shuffle, COLORS, part } = UI;
  const Sim = CondaSim, B = window.KPDL[2];
  const INK = "#16233f";
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickOne = (a) => a[rand(0, a.length - 1)];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const each = (act, list, keys, n) => () => shuffle(keys.flatMap((k) => draw(act, list.filter((q) => q.a === k), n)));
  chapter(2);

  deck($("#g-thuatngu"), "thuatngu", `Mỗi lượt có 8 thẻ, rút ngẫu nhiên từ ${B.thuatngu.length} thẻ.`, each("thuatngu", B.thuatngu, [B.G, B.M, B.Q, B.I], 2), [B.G, B.M, B.Q, B.I]);
  deck($("#g-chonlenh"), "chonlenh", `Mỗi lượt có 8 việc cần làm, rút ngẫu nhiên từ ${B.chonlenh.length} việc. Chọn đúng câu lệnh cho từng việc.`, () => draw("chonlenh", B.chonlenh, 8));
  deck($("#g-loi"), "loi", `Mỗi lượt có 6 thông báo lỗi, rút ngẫu nhiên từ ${B.loi.length} thông báo. Nguyên nhân hợp lý nhất là gì?`, () => draw("loi", B.loi, 6));
  deck($("#g-ide"), "ide", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.ide.length} tình huống.`, each("ide", B.ide, [B.JL, B.SP, B.PC, B.CO], 2), [B.JL, B.SP, B.PC, B.CO]);

  /* ===== Hình đầu trang: ba môi trường, mỗi nơi một bộ gói ===== */
  part(function () {
    const box = [{ x: 3, n: "base", p: ["conda", "Python 3.13", "numpy 2.2"] }, { x: 35.5, n: "du-an-cu", p: ["Python 3.9", "numpy 1.26", "scipy 1.13", "pandas 2.2"] }, { x: 68, n: "kpdl", p: ["Python 3.12", "numpy 2.5", "scikit-learn", "opencv"] }];
    let t = 0;
    const order = [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0], [1, 1], [2, 1], [1, 2], [2, 2], [1, 3], [2, 3]], N = 12;
    const plot = new Plot($("#hero"), (p) => {
      const g = p.g, rr = (x, y, w, h, r, f, s) => { g.beginPath(); g.roundRect(x * p.s, y * p.s, w * p.s, h * p.s, r * p.s); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = 2; g.stroke(); } };
      box.forEach((b, i) => { rr(b.x, 7, 29, 61, 2, "#fff", COLORS[i]); p.text(b.n, { x: b.x + 14.5, y: 13 }, { bold: true, color: INK, size: 4.4 * p.s }); });
      order.forEach(([b, k], i) => {
        const u = Math.max(0, Math.min(1, (t - i * N) / N)); if (!u) return;
        const e = 1 - (1 - u) ** 3, y = 22 + k * 11, y0 = -12; g.globalAlpha = e;
        rr(box[b].x + 2, y0 + (y - y0) * e, 25, 8.6, 1.4, ["#dfe9fb", "#fbe8d8", "#d9f0e6"][b]); p.text(box[b].p[k], { x: box[b].x + 14.5, y: y0 + (y - y0) * e + 4.4 }, { color: INK, size: 3.3 * p.s }); g.globalAlpha = 1;
      });
    });
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) t = 1e4;
    else setInterval(() => { if (document.hidden) return; if (++t > order.length * N + 90) t = 0; if (t <= order.length * N + 1) plot.draw(); }, 40);
    plot.draw();
  });

  /* ===== Cửa sổ lệnh giả lập =====
     o.after(kết quả, dòng lệnh) gọi sau mỗi lệnh. */
  function terminal(el, o) {
    let S = Sim.fresh(), past = [], at = 0;
    el.innerHTML = `<div class="term"><div class="scr" tabindex="0" aria-live="polite" aria-label="Kết quả lệnh"></div><form><span class="ps"></span><input type="text" aria-label="Gõ lệnh rồi bấm Enter" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form></div><div class="envs"></div>`;
    const scr = $(".scr", el), inp = $("input", el), ps = $(".ps", el), box = $(".envs", el);
    const put = (t, c) => { const d = document.createElement("div"); d.className = c || ""; d.textContent = t; scr.append(d); scr.scrollTop = scr.scrollHeight; };
    function paint() {
      ps.textContent = `(${S.on}) C:\\>`;
      box.innerHTML = Object.entries(S.envs).map(([n, e]) => `<div class="${n === S.on ? "on" : ""}"><b>${esc(n)}</b><span>${e.py ? "Python " + e.py : "chưa có Python"}</span>${Object.entries(e.pkg).sort().map(([k, v]) => `<i>${k} ${v}</i>`).join("")}</div>`).join("");
    }
    function exec(line) {
      line = line.trim(); if (!line) return;
      if (line === "cls" || line === "clear") { scr.textContent = ""; inp.value = ""; return; }
      past.push(line); at = past.length; put(`(${S.on}) C:\\> ${line}`, "cmd");
      const r = Sim.run(S, line); if (r.out) put(r.out, r.err ? "bad" : ""); if (r.tip) put(r.tip, "tip");
      inp.value = ""; paint(); if (o.after) o.after(r, line);
    }
    $("form", el).onsubmit = (e) => { e.preventDefault(); exec(inp.value); };
    inp.onkeydown = (e) => { if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1))); inp.value = past[at] || ""; };
    paint();
    return { exec, put, focus: () => inp.focus({ preventScroll: true }), get state() { return S; }, load(s) { S = s; scr.textContent = ""; past = []; at = 0; inp.value = ""; paint(); }, lock(v) { inp.disabled = v; }, type(t) { inp.value = t; inp.focus({ preventScroll: true }); } };
  }

  /* Phòng thí nghiệm */
  part(function () {
    const T = terminal($("#cd-term"), {}), TRY = ["conda --version", "conda info --envs", "conda create --name HUE python=3.12", "conda activate HUE", "conda install pandas", "conda list", "conda search scipy", "pip install opencv-python", "conda activate"];
    $("#cd-try").innerHTML = TRY.map((t) => `<button class="btn" type="button">${t}</button>`).join("");
    $("#cd-try").onclick = (e) => { if (e.target.matches(".btn")) T.exec(e.target.textContent); };
    $("#cd-reset").onclick = () => T.load(Sim.fresh());
  });

  /* ===== Trò chơi 2: tập gõ lệnh ===== */
  part(function () {
    const TEN = ["HUE", "CV", "kpdl", "baitap", "doan", "luanvan", "thunghiem", "nhom5"], GOI = ["pandas", "scipy", "seaborn", "matplotlib", "scikit-learn", "biopython", "keras"];
    const env = (py, pkg) => ({ py, pkg: { ...pkg } }), used = (l, re) => re.test(l.trim().replace(/—/g, "--"));
    /* Mỗi nhiệm vụ: de (đề), set(S) chuẩn bị, ok(S, dòng lệnh, kết quả), sol (lời giải) */
    const MAKE = {
      "m-ver": () => ({ de: "Kiểm tra conda trên máy là phiên bản nào.", ok: (S, l, r) => !r.err && used(l, /^conda\s+(--version|-V)$/), sol: "conda --version" }),
      "m-envs": (n) => ({ de: "Liệt kê tất cả môi trường đang có.", set: (S) => { S.envs[n] = env("3.12"); }, ok: (S, l, r) => !r.err && used(l, /^conda\s+(info\s+(--envs|-e)|env\s+list)$/), sol: "conda info --envs" }),
      "m-create": (n) => { const v = pickOne(["3.10", "3.11", "3.12", "3.14"]); return { de: `Tạo môi trường tên ${n} dùng Python ${v}.`, ok: (S) => S.envs[n] && S.envs[n].py === v, sol: `conda create --name ${n} python=${v}` }; },
      "m-act": (n) => ({ de: `Môi trường ${n} đã có sẵn. Chuyển sang môi trường đó.`, set: (S) => { S.envs[n] = env("3.12", { numpy: "2.5.5" }); }, ok: (S) => S.on === n, sol: `conda activate ${n}` }),
      "m-inst": (n, g) => ({ de: `Bạn đang ở môi trường ${n}. Cài gói ${g} vào đây.`, set: (S) => { S.envs[n] = env("3.12"); S.on = n; }, ok: (S) => S.envs[n] && S.envs[n].pkg[g], sol: `conda install ${g}` }),
      "m-instn": (n, g) => ({ de: `Bạn đang ở base. Không rời khỏi base, cài ${g} vào môi trường ${n} bằng một câu lệnh.`, set: (S) => { S.envs[n] = env("3.12"); }, ok: (S, l) => S.on === "base" && S.envs[n] && S.envs[n].pkg[g] && used(l, /^conda\s+install/), sol: `conda install --name ${n} ${g}` }),
      "m-spec": (n) => { const [g, v, f] = pickOne([["numpy", "1.26", "1.26.4"], ["scipy", "1.14", "1.14.1"], ["pandas", "2.2", "2.2.3"], ["scikit-learn", "1.7", "1.7.2"]]); return { de: `Bạn đang ở môi trường ${n}. Dự án cũ cần ${g} phiên bản ${v}. Cài đúng phiên bản đó.`, set: (S) => { S.envs[n] = env("3.11"); S.on = n; }, ok: (S) => S.envs[n] && S.envs[n].pkg[g] === f, sol: `conda install ${g}=${v}` }; },
      "m-listn": (n) => ({ de: `Bạn đang ở base. Xem các gói trong môi trường ${n} mà không kích hoạt nó.`, set: (S) => { S.envs[n] = env("3.12", { numpy: "2.5.5", pandas: "3.1.2" }); }, ok: (S, l, r) => !r.err && S.on === "base" && used(l, new RegExp(`^conda\\s+list\\s+(-n|--name)(\\s+|=)${n}$`)), sol: `conda list -n ${n}` }),
      "m-search": (n, g) => ({ de: `Trước khi cài, xem kho conda có những phiên bản ${g} nào.`, ok: (S, l, r) => !r.err && used(l, new RegExp(`^conda\\s+search\\s+${g}$`)), sol: `conda search ${g}` }),
      "m-pip": (n) => ({ de: `Bạn đang ở môi trường ${n}. Cài lazypredict, gói này không có trong kênh mặc định của conda.`, set: (S) => { S.envs[n] = env("3.12"); S.on = n; }, ok: (S) => S.envs[n] && S.envs[n].pkg.lazypredict, sol: "pip install lazypredict" }),
      "m-upd": (n) => ({ de: `Bạn đang ở môi trường ${n}, pandas ở đây là bản cũ 2.2.3. Cập nhật lên bản mới.`, set: (S) => { S.envs[n] = env("3.12", { pandas: "2.2.3", numpy: "2.5.5" }); S.on = n; }, ok: (S) => S.envs[n] && S.envs[n].pkg.pandas === "3.1.2", sol: "conda update pandas" }),
      "m-rm": (n) => ({ de: `Môi trường ${n} không dùng nữa. Xóa hẳn nó.`, set: (S) => { S.envs[n] = env("3.10", { numpy: "2.2.6" }); }, ok: (S) => !S.envs[n], sol: `conda env remove -n ${n}` }),
      "m-back": (n) => ({ de: `Bạn đang ở môi trường ${n}. Quay về base.`, set: (S) => { S.envs[n] = env("3.12"); S.on = n; }, ok: (S) => S.on === "base", sol: "conda activate" }),
      "m-cv2": (n) => ({ de: `Bạn đang ở môi trường ${n}. Notebook báo: No module named 'cv2'. Cài gói để dùng được cv2.`, set: (S) => { S.envs[n] = env("3.12", { numpy: "2.5.5" }); S.on = n; }, ok: (S) => S.envs[n] && (S.envs[n].pkg["opencv-python"] || S.envs[n].pkg.opencv), sol: "pip install opencv-python" }),
      "m-pkgs": (n) => { const [a, b] = shuffle(["pandas", "matplotlib", "scipy", "keras"]).slice(0, 2); return { de: `Bằng một câu lệnh, tạo môi trường ${n} có sẵn ${a} và ${b}.`, ok: (S, l) => S.envs[n] && S.envs[n].pkg[a] && S.envs[n].pkg[b] && used(l, /^conda\s+create/), sol: `conda create --name ${n} ${a} ${b}` }; },
      "m-py": (n) => ({ de: "Xem Python trong môi trường hiện tại là phiên bản nào.", set: (S) => { S.envs[n] = env(pickOne(["3.10", "3.11", "3.12"])); S.on = n; }, ok: (S, l, r) => !r.err && used(l, /^(python\s+(--version|-V)|conda\s+list(\s+python)?)$/), sol: "python --version" }),
    };
    const el = $("#g-lenh"); let run, cur, i, bad, hint, got, miss, T;
    const build = (id) => ({ id, ...MAKE[id](pickOne(TEN), pickOne(GOI)) });
    function idle() {
      el.innerHTML = `<p>Mỗi lượt có 6 nhiệm vụ rút từ ${Object.keys(MAKE).length} dạng, tên môi trường và tên gói đổi ngẫu nhiên. Gõ sai lệnh từ hai lần trở lên thì còn 0,7 điểm cho nhiệm vụ đó, xem gợi ý thì còn 0,4. Lệnh tra cứu như conda list không bị tính là sai.</p><button class="btn main" type="button">Bắt đầu</button>`;
      $(".btn", el).onclick = start;
    }
    function start() {
      run = draw("lenh", Object.keys(MAKE).map((id) => ({ id })), 6).map((x) => build(x.id)); Score.save(); i = 0; got = []; miss = [];
      el.innerHTML = `<div class="track" aria-hidden="true"></div><p class="num"></p><p class="card-q"></p><div class="tt"></div><div class="say" aria-live="polite"></div><div class="row"><button class="btn" type="button" data-h>Gợi ý</button><button class="btn main" type="button" data-n hidden></button></div>`;
      T = terminal($(".tt", el), { after }); el.append($(".envs", el)); $("[data-h]", el).onclick = help; $("[data-n]", el).onclick = next; show();
    }
    const track = () => { $(".track", el).innerHTML = run.map((_, k) => `<i class="${got[k] != null ? (got[k] === 1 ? "r" : "w") : k === i ? "c" : ""}"></i>`).join(""); };
    const say = (t, c) => { const s = $(".say", el); s.className = "say " + (c || ""); s.innerHTML = `<p>${t}</p>`; };
    function show() {
      cur = run[i]; bad = 0; hint = false; const S = Sim.fresh(); if (cur.set) cur.set(S); T.load(S); T.lock(false); track();
      $(".num", el).textContent = `Nhiệm vụ ${i + 1}/${run.length}`; $(".card-q", el).textContent = cur.de; $("[data-n]", el).hidden = true; $("[data-h]", el).hidden = false; say("Gõ lệnh vào dòng cuối của cửa sổ rồi bấm Enter."); T.focus();
    }
    function after(r, l) {
      if (got[i] != null) return;
      if (cur.ok(T.state, l, r)) {
        got[i] = hint ? 0.4 : bad >= 2 ? 0.7 : 1; if (got[i] < 1) miss.push(cur.id);
        T.lock(true); track(); say(`Xong.${l.trim() === cur.sol ? "" : ` Một cách viết khác: <span class="num">${cur.sol}</span>`}`, "ok");
        const n = $("[data-n]", el); n.hidden = false; n.textContent = i + 1 < run.length ? "Nhiệm vụ tiếp" : "Xem kết quả"; n.focus({ preventScroll: true }); $("[data-h]", el).hidden = true;
      } else if (r.err) { bad++; say("Lệnh báo lỗi. Đọc dòng thông báo trong cửa sổ rồi thử lại.", "no"); }
      else say("Lệnh chạy được nhưng chưa làm xong nhiệm vụ. Đọc lại đề rồi thử tiếp.");
    }
    function help() { hint = true; say(`Lệnh cần gõ: <span class="num">${cur.sol}</span>`); T.focus(); }
    function next() {
      if (++i < run.length) return show();
      const s = (got.reduce((a, b) => a + b, 0) / run.length) * 10, k = got.filter((v) => v === 1).length;
      el.innerHTML = `<p class="card-q">Bạn làm xong ${run.length} nhiệm vụ, ${k} nhiệm vụ gõ đúng mà không cần gợi ý, đạt ${vn(s, 1)}/10 điểm.</p><button class="btn main" type="button">Chơi lại với nhiệm vụ khác</button>`;
      $(".btn", el).onclick = start; Score.done("lenh", { score: s, ok: k, total: run.length, miss });
    }
    game("lenh", idle);
    window.KPDL_CMD = { ids: Object.keys(MAKE), build }; /* dùng khi kiểm thử */
  });

  /* ===== Ôn tập ===== */
  const TEN = ["HUE", "kpdl", "doan", "thunghiem", "luanvan", "nhom3"], GOI = ["pandas", "scipy", "seaborn", "matplotlib", "keras"];
  const q = (id, text, a, wrong, why) => { const o = [a, ...new Set(wrong.filter((w) => w !== a))].slice(0, 4); return o.length < 4 ? null : { id, q: text, a, o, why }; };
  const GEN = [
    () => { const n = pickOne(TEN), v = pickOne(["3.10", "3.11", "3.12", "3.13"]); return q("t-tao", `Lệnh nào tạo môi trường tên ${n} dùng Python ${v}?`, `conda create -n ${n} python=${v}`, shuffle([`conda create -n python=${v} ${n}`, `conda install -n ${n} python=${v}`, `conda activate -n ${n} python=${v}`, `conda create ${n} python ${v}`]), "create tạo môi trường, ngay sau -n là tên, rồi đến các gói cần có."); },
    () => { const n = pickOne(TEN), g = pickOne(GOI); return q("t-cai", `Đang ở base. Lệnh nào cài ${g} vào môi trường ${n}?`, `conda install -n ${n} ${g}`, shuffle([`conda install ${g}`, `conda install -n ${g} ${n}`, `conda list -n ${n} ${g}`, `pip install -n ${n} ${g}`]), "Ngay sau -n là tên môi trường. Bỏ -n thì gói vào base."); },
    () => { const [g, v] = pickOne([["numpy", "2.0.2"], ["pandas", "2.2.3"], ["scipy", "1.14.1"], ["matplotlib", "3.10.9"]]), c = Math.random() < 0.5; return q("t-ban", `Cài đúng ${g} phiên bản ${v} bằng ${c ? "conda" : "pip"}, viết thế nào?`, c ? `conda install ${g}=${v}` : `pip install ${g}==${v}`, c ? [`conda install ${g} ${v}`, `conda install ${g}:${v}`, `conda search ${g}=${v}`] : [`pip install ${g}=${v}`, `pip install ${g} ${v}`, `pip search ${g}==${v}`], "conda dùng một dấu bằng, pip dùng hai dấu bằng."); },
    () => { const n = pickOne(TEN), g = pickOne(GOI), m = rand(0, 2), dst = m === 0 ? "base" : n, tail = [`conda install ${g}`, `conda install -n ${n} ${g}`, `conda install ${g}`][m], where = m === 2 ? n : "base"; return { id: "t-dau", q: `Dấu nhắc lệnh là (${where}) C:\\>. Gõ ${tail}. Gói ${g} được cài vào đâu?`, a: `Môi trường ${dst}`, o: ["Môi trường base", `Môi trường ${n}`, "Cả hai môi trường"], why: m === 1 ? "Tham số -n được ưu tiên hơn môi trường đang mở." : "Không có -n thì gói vào môi trường đang mở." }; },
    () => { const a = 1, b = rand(3, 18), k = rand(1, 5); return q("t-khop", `Lệnh conda install scipy=${a}.${b} chấp nhận phiên bản nào?`, `${a}.${b}.${k}`, shuffle([`${a}.${b + 1}.0`, `${a + 1}.${b}.${k}`, `${a}.${b - 1}.${k}`, `${a}.${b * 10 + k}`]), `Một dấu bằng nghĩa là mọi bản bắt đầu bằng ${a}.${b}, ví dụ ${a}.${b}.0, ${a}.${b}.1.`); },
  ];
  const gen = (g) => { for (;;) { const r = g(); if (r) return r; } };
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 15 câu: 12 câu rút từ ${B.ontap.length} câu trong ngân hàng và 3 câu sinh ngẫu nhiên. Lượt sau ưu tiên câu bạn chưa gặp.`,
    () => shuffle([...draw("ontap", B.ontap.filter((x) => x.sec === "G"), 3), ...draw("ontap", B.ontap.filter((x) => x.sec === "C"), 3), ..."ANI".split("").flatMap((s) => draw("ontap", B.ontap.filter((x) => x.sec === s), 2)), ...shuffle(GEN).slice(0, 3).map(gen)]));
  window.KPDL_GEN = GEN.map((g) => () => gen(g)); /* dùng khi kiểm thử */
})();
