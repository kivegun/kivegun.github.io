/* Cửa sổ lệnh giả lập: một phần nhỏ của conda và pip, đủ cho các lệnh trong chương 2.
   Thông báo lỗi chép theo conda 26.11 và pip. Không cài gì lên máy người dùng. */
(function () {
  "use strict";
  /* Kho gói rút gọn, xem ngày 24/12/2026. c: có trong kênh mặc định của conda; f: chỉ có trong conda-forge; p: có trên PyPI.
     v: các phiên bản kèm Python thấp nhất, cao nhất dùng được; mới nhất đứng cuối. d: gói phụ thuộc */
  const REPO = {
    numpy: { v: [["1.26.4", 9, 12], ["2.0.2", 9, 12], ["2.2.6", 10, 13], ["2.4.6", 11, 14], ["2.5.5", 12, 14]], c: 1, p: 1 },
    pandas: { v: [["2.2.3", 9, 13], ["2.3.3", 9, 14], ["3.1.2", 11, 14]], c: 1, p: 1, d: ["numpy"] },
    scipy: { v: [["1.13.1", 9, 12], ["1.14.1", 10, 13], ["1.15.3", 10, 13], ["1.17.1", 11, 14], ["1.18.1", 12, 14]], c: 1, p: 1, d: ["numpy"] },
    matplotlib: { v: [["3.9.4", 9, 13], ["3.10.9", 10, 14], ["3.11.2", 11, 14]], c: 1, p: 1, d: ["numpy"] },
    seaborn: { v: [["0.13.2", 9, 14]], c: 1, p: 1, d: ["numpy", "pandas", "matplotlib"] },
    "scikit-learn": { v: [["1.6.1", 9, 13], ["1.7.2", 10, 14], ["1.9.1", 11, 14], ["1.10.0", 12, 14]], c: 1, p: 1, d: ["numpy", "scipy"] },
    tensorflow: { v: [["2.20.0", 9, 13], ["2.21.0", 10, 13], ["2.22.1", 10, 14]], c: 1, p: 1, d: ["numpy", "keras"] },
    keras: { v: [["3.10.0", 9, 13], ["3.12.4", 10, 14], ["3.16.0", 11, 14]], c: 1, p: 1, d: ["numpy"] },
    opencv: { v: [["4.12.0", 9, 13], ["4.14.0", 10, 14]], c: 1, d: ["numpy"] }, "opencv-python": { v: [["5.1.0", 9, 14]], p: 1, d: ["numpy"] },
    pillow: { v: [["11.3.0", 9, 14], ["12.3.0", 10, 14], ["13.0.0", 11, 14]], c: 1, p: 1 }, biopython: { v: [["1.85", 9, 13], ["1.89", 10, 14]], c: 1, p: 1, d: ["numpy"] },
    lazypredict: { v: [["0.3.0", 9, 13], ["0.4.0", 10, 14]], f: 1, p: 1, d: ["scikit-learn", "pandas"] },
    jupyterlab: { v: [["4.5.11", 9, 14], ["4.7.0", 11, 14]], c: 1, p: 1 }, spyder: { v: [["6.1.9", 9, 14]], c: 1, p: 1 },
  };
  const PY = ["3.9", "3.10", "3.11", "3.12", "3.13", "3.14"], IMPORT = { sklearn: ["scikit-learn"], cv2: ["opencv-python", "opencv"], PIL: ["pillow"] };
  const minor = (py) => +(py || "3.13").split(".")[1], CONDA = "26.11.0";
  const base = () => ({ py: "3.13", pkg: { numpy: "2.2.6", pandas: "2.3.3", matplotlib: "3.10.9", scipy: "1.15.3", "scikit-learn": "1.7.2", jupyterlab: "4.5.11", spyder: "6.1.9" } });
  const fresh = () => ({ envs: { base: base() }, on: "base", back: [] });

  /* run(state, dòng lệnh) → {out: chuỗi kết quả, err: có lỗi hay không, tip: gợi ý tiếng Việt} và sửa state tại chỗ */
  function run(S, line) {
    const raw = line.trim().replace(/—/g, "--"), a = raw.split(/\s+/), ok = (out, tip) => ({ out: out || "", tip }), no = (out, tip) => ({ out, tip, err: true });
    if (!raw) return ok("");
    if (/(^|\s)–/.test(raw)) return no("conda: error: unrecognized arguments: " + a.find((x) => x[0] === "–"), "Bạn đang dùng dấu gạch ngang dài (–), thường gặp khi chép lệnh từ slide hoặc Word. Hãy gõ dấu trừ (-) trên bàn phím.");
    if (/^(import|from|print)\b/.test(raw)) return no(`'${a[0]}' is not recognized as an internal or external command, operable program or batch file.`, "Đây là câu lệnh Python. Gõ nó trong Python hoặc notebook, không gõ ở cửa sổ lệnh.");
    if (a[0] === "python") {
      const E = S.envs[S.on];
      if (/^(--version|-V)$/.test(a[1] || "")) return ok(`Python ${E.py || S.envs.base.py}`, E.py ? "" : `Môi trường ${S.on} chưa có Python, máy đang dùng Python của base.`);
      const m = raw.match(/^python\s+-c\s+["'](.*)["']$/), mod = m && (m[1].match(/^\s*import\s+([\w.]+)/) || [])[1];
      if (mod) { const need = IMPORT[mod] || [mod.toLowerCase()]; return need.some((n) => E.pkg[n]) || ["sys", "os", "math"].includes(mod) ? ok("", `Không báo gì nghĩa là ${mod} đã dùng được trong môi trường ${S.on}.`) : no(`Traceback (most recent call last):\n  File "<string>", line 1, in <module>\nModuleNotFoundError: No module named '${mod}'`, `Môi trường ${S.on} chưa có gói chứa ${mod}.`); }
      return no("Bản giả lập chỉ hiểu python --version và python -c \"import tên\".");
    }
    if (a[0] === "pip") return pip(S, a.slice(1), ok, no);
    if (/^(jupyter|jupyter-lab|spyder)$/.test(a[0])) return ok("", "Trên máy thật, lệnh này mở công cụ lập trình. Bản giả lập không mở được.");
    if (/^(cd|dir|ls|pwd|exit)$/.test(a[0])) return ok("", "Đây là lệnh của hệ điều hành, bản giả lập không có.");
    if (a[0] !== "conda") return no(`'${a[0]}' is not recognized as an internal or external command,\noperable program or batch file.`, /^cond|^cnd|^cona/i.test(a[0]) ? "Hình như bạn gõ sai chữ conda." : "Bản giả lập chỉ hiểu conda, pip và python.");
    return conda(S, a.slice(1), ok, no);
  }

  const envs = (S) => "# conda environments:\n#\n# * -> active\n" + Object.keys(S.envs).map((n) => `${n.padEnd(20)} ${n === S.on ? "*" : " "}  C:\\anaconda3${n === "base" ? "" : "\\envs\\" + n}`).join("\n");
  const listing = (S, n, only) => `# packages in environment at C:\\anaconda3${n === "base" ? "" : "\\envs\\" + n}:\n#\n# Name                 Version\n` + [["python", S.envs[n].py], ...Object.entries(S.envs[n].pkg)].filter(([k]) => !only || k.includes(only)).sort().map(([k, v]) => `${k.padEnd(22)} ${v}`).join("\n");

  /* Đọc "scipy=1.14" hoặc "scipy==1.14.1" */
  const spec = (t) => { const m = t.match(/^([A-Za-z0-9_-]+?)(?:(={1,2})([\w.]+))?$/); return m && { n: m[1].toLowerCase(), v: m[3], eq: m[2] }; };
  const hit = (x, v) => !v || x === v || x.startsWith(v + ".");
  const pick = (R, v, py) => ([...R.v].reverse().find((x) => hit(x[0], v) && minor(py) >= x[1] && minor(py) <= x[2]) || [])[0];
  /* from: "c" kênh mặc định, "f" conda-forge (gồm cả gói của kênh mặc định), "p" PyPI */
  const there = (R, from) => R && (R[from] || (from === "f" && R.c));
  function plan(E, specs, from) {
    const add = {}, lost = [], clash = [];
    const go = (n, v) => { const ver = pick(REPO[n], v, E.py); if (!ver) return; if (v || !E.pkg[n]) add[n] = ver; (REPO[n].d || []).forEach((d) => { if (!E.pkg[d] && !add[d]) go(d); }); };
    specs.forEach((s) => { const R = REPO[s.n], full = s.n + (s.v ? (s.eq || "=") + s.v : ""); if (!there(R, from) || !R.v.some((x) => hit(x[0], s.v))) lost.push(full); else if (!pick(R, s.v, E.py)) clash.push([full, R.v.find((x) => hit(x[0], s.v)), E.py]); else go(s.n, s.v); });
    return { add, lost, clash };
  }
  const bad = (r, no) => r.lost.length ? no(notFound(r.lost), tipLost(r.lost)) : r.clash.length ? no(`LibMambaUnsatisfiableError: The following packages are incompatible\n├─ python ${r.clash[0][2]}\n└─ ${r.clash[0][0]} would require python >=3.${r.clash[0][1][1]},<3.${r.clash[0][1][2] + 1}`, "Phiên bản gói này không dùng được với Python của môi trường. Chọn phiên bản khác, hoặc tạo môi trường mới với Python phù hợp.") : null;
  const notFound = (l) => "PackagesNotFoundInChannelsError: The following packages are not available from current channels:\n\n" + l.map((x) => "  - " + x).join("\n");
  const tipLost = (l) => { const n = l[0].split("=")[0]; return n === "cv2" ? "cv2 là tên dùng khi import. Tên gói là opencv-python (pip) hoặc opencv (conda)." : n === "sklearn" ? "sklearn là tên dùng khi import. Tên gói là scikit-learn." : REPO[n] && REPO[n].p && !REPO[n].c ? `Kênh mặc định của conda không có ${n}, nhưng PyPI có. Thử dùng pip.` : REPO[n] ? "Kho không có đúng phiên bản này. Dùng conda search để xem các phiên bản hiện có." : "Kiểm tra lại chính tả của tên gói."; };

  /* Tách tùy chọn -n/--name, -y khỏi danh sách tham số */
  function parse(a) {
    const r = { rest: [], flags: [] };
    for (let i = 0; i < a.length; i++) {
      const t = a[i];
      if (t === "-n" || t === "--name") r.name = a[++i] || ""; else if (t.startsWith("--name=")) r.name = t.slice(7);
      else if (t === "-y" || t === "--yes") r.yes = true; else if (t === "-c" || t === "--channel") r.ch = a[++i]; else if (t[0] === "-") r.flags.push(t); else r.rest.push(t);
    }
    return r;
  }
  function conda(S, a, ok, no) {
    const c = a[0], p = parse(a.slice(1)), from = p.ch === "conda-forge" ? "f" : "c", has = (n) => Object.prototype.hasOwnProperty.call(S.envs, n);
    const nowhere = (n) => no(`EnvironmentLocationNotFound: Not a conda environment: C:\\anaconda3\\envs\\${n}`, `Chưa có môi trường tên ${n}. Xem danh sách bằng conda info --envs.`);
    if (c === "--version" || c === "-V") return ok("conda " + CONDA);
    if (!c) return no("usage: conda [-h] [-v] COMMAND ...", "Gõ thêm lệnh con, ví dụ conda list.");
    if (c === "info") return p.flags.some((f) => f === "--envs" || f === "-e") ? ok(envs(S)) : ok(`     active environment : ${S.on}\n          conda version : ${CONDA}\n         python version : ${S.envs.base.py}`);
    if (c === "env") {
      const s = a[1], q = parse(a.slice(2));
      if (s === "list") return ok(envs(S));
      if (s === "remove") {
        if (!q.name) return no("ArgumentError: one of the arguments -n/--name -p/--prefix is required");
        if (!has(q.name)) return nowhere(q.name);
        return drop(S, q.name, ok, no);
      }
      if (["create", "update", "export", "config"].includes(s)) return ok("", `conda env ${s} là lệnh có thật nhưng bản giả lập chưa có.`);
      return no(`conda env: error: argument COMMAND: invalid choice: '${s || ""}' (choose from 'config', 'create', 'export', 'list', 'remove', 'update')`);
    }
    if (c === "activate" || c === "deactivate") {
      S.back = S.back || [];
      if (c === "deactivate") {
        if (S.on === "base" && !S.back.length) return ok("", "Bạn đang ở base rồi. Trên máy thật, lệnh này tắt luôn base và chữ (base) biến mất.");
        do S.on = S.back.pop() || "base"; while (!has(S.on)); return ok("");
      }
      const n = p.rest[0] || "base";
      if (p.name != null) return no("ArgumentError: activate does not accept more than one argument", "Sau activate gõ thẳng tên môi trường, không cần --name.");
      if (!has(n)) return no(`EnvironmentNameNotFound: Could not find conda environment: ${n}\nYou can list all discoverable environments with \`conda info --envs\`.`);
      if (n !== S.on) S.back.push(S.on); S.on = n; return ok("");
    }
    if (c === "list") { const n = p.name || S.on; return has(n) ? ok(listing(S, n, p.rest[0])) : nowhere(n); }
    if (c === "search") {
      const s = p.rest[0] && spec(p.rest[0]); if (!s) return no("conda search: error: the following arguments are required: MatchSpec");
      const R = REPO[s.n]; if (s.n === "python") return ok("# Name                 Version\n" + PY.map((v) => "python                 " + v).join("\n"));
      return there(R, from) ? ok("# Name                 Version\n" + R.v.map((v) => `${s.n.padEnd(22)} ${v[0]}`).join("\n")) : no(notFound([s.n]), tipLost([s.n]));
    }
    if (c === "create") {
      if (!p.name) return no("ArgumentError: one of the arguments -n/--name -p/--prefix is required", "Thiếu tên môi trường. Thêm --name và một cái tên.");
      if (/[\\/]/.test(p.name)) return no("CondaValueError: Environment names cannot contain path separators", "Đặt tên ngắn, không dấu, không có dấu cách và dấu gạch chéo.");
      if (has(p.name)) return no(`CondaValueError: prefix already exists: C:\\anaconda3\\envs\\${p.name}`, "Tên này đã dùng rồi. Chọn tên khác hoặc xóa môi trường cũ.");
      const E = { py: "", pkg: {} }; let sp = p.rest.map(spec); if (sp.includes(null)) return no("InvalidMatchSpec: Invalid spec");
      const py = sp.find((s) => s.n === "python"); sp = sp.filter((s) => s.n !== "python");
      if (py) { const v = py.v ? PY.find((x) => x === py.v) : "3.13"; if (!v) return no(notFound(["python=" + py.v]), `Kho giả lập có Python ${PY.join(", ")}.`); E.py = v; }
      const r = plan(E, sp, from), z = bad(r, no); if (z) return z;
      if (!E.py && Object.keys(r.add).length) E.py = "3.13"; Object.assign(E.pkg, r.add); S.envs[p.name] = E;
      return ok(news(E.py ? { python: E.py, ...r.add } : r.add) + `\n#\n# To activate this environment, use\n#\n#     $ conda activate ${p.name}`, E.py ? "" : "Môi trường này đang rỗng, chưa có cả Python. Lần sau nên ghi thêm python=3.12.");
    }
    if (c === "install" || c === "update" || c === "upgrade" || c === "remove" || c === "uninstall") {
      const n = p.name || S.on; if (!has(n)) return nowhere(n); const E = S.envs[n];
      if (/^(remove|uninstall)$/.test(c)) {
        if (p.flags.includes("--all")) return drop(S, n, ok, no);
        if (!p.rest.length) return no("CondaValueError: no package names supplied");
        const miss = p.rest.filter((x) => !E.pkg[x]); if (miss.length) return no(`PackagesNotFoundInPrefixError: The following packages are missing from the target environment:\n  prefix: ${n}\n` + miss.map((x) => "  - " + x).join("\n"));
        p.rest.forEach((x) => delete E.pkg[x]); return ok("The following packages will be REMOVED:\n\n" + p.rest.map((x) => "  " + x).join("\n") + "\n\nExecuting transaction: done");
      }
      if (c[0] === "u" && p.flags.includes("--all")) p.rest = Object.keys(E.pkg);
      if (!p.rest.length) return no("CondaValueError: too few arguments, must supply one of command line packages, --file or --revision", "Thiếu tên gói.");
      const sp = p.rest.map(spec); if (sp.includes(null)) return no("InvalidMatchSpec: Invalid spec");
      if (c[0] === "u") {
        const up = {}; for (const s of sp) { if (s.n === "conda" || s.n === "python") continue; if (!E.pkg[s.n]) return no(`PackageNotInstalledError: Package is not installed in prefix.\n  prefix: ${n}\n  package name: ${s.n}`, "Chỉ cập nhật được gói đã cài. Muốn cài mới thì dùng conda install."); const v = pick(REPO[s.n], "", E.py); if (v !== E.pkg[s.n]) up[s.n] = v; }
        const t = Object.keys(up).map((k) => `  ${k}  ${E.pkg[k]} --> ${up[k]}`).join("\n"); Object.assign(E.pkg, up); return ok(t ? "The following packages will be UPDATED:\n\n" + t + "\n\nExecuting transaction: done" : "# All requested packages already installed.");
      }
      const py = sp.find((s) => s.n === "python"), v = py && py.v ? PY.find((x) => x === py.v) : "3.13";
      if (!v) return no(notFound(["python=" + py.v]), `Kho giả lập có Python ${PY.join(", ")}.`);
      const old = E.py; if (py || !E.py) E.py = v;
      const r = plan(E, sp.filter((s) => s.n !== "python"), from), z = bad(r, no); if (z) { E.py = old; return z; }
      if (E.py !== old) r.add = { python: E.py, ...r.add };
      for (const k in r.add) if (k !== "python") E.pkg[k] = r.add[k];
      return ok(Object.keys(r.add).length ? news(r.add) : "# All requested packages already installed.", n === "base" && Object.keys(r.add).length ? "Bạn vừa cài vào base. Nên tạo môi trường riêng cho từng dự án." : "");
    }
    if (/^(clean|compare|config|doctor|export|init|notices|package|rename|run|repoquery|tos|-h|--help)$/.test(c)) return ok("", `conda ${c} là lệnh có thật nhưng bản giả lập chưa có.`);
    return no(`conda: error: argument COMMAND: invalid choice: '${c}' (choose from 'activate', 'create', 'deactivate', 'env', 'info', 'install', 'list', 'remove', 'search', 'update')`, "Kiểm tra lại chính tả của lệnh con.");
  }
  const news = (o) => !Object.keys(o).length ? "Executing transaction: done" : "The following NEW packages will be INSTALLED:\n\n" + Object.entries(o).map(([k, v]) => `  ${k.padEnd(18)} ${v}`).join("\n") + "\n\nProceed ([y]/n)? y\n\nExecuting transaction: done";
  function drop(S, n, ok, no) {
    if (n === "base") return no("CondaEnvironmentError: Cannot remove root environment");
    if (n === S.on) return no("CondaEnvironmentError: Cannot remove current environment. Deactivate and run conda remove again", "Chuyển về base bằng conda activate rồi mới xóa.");
    delete S.envs[n]; return ok("Executing transaction: done");
  }
  function pip(S, a, ok, no) {
    const E = S.envs[S.on], c = a[0], l = a.slice(1).filter((x) => x[0] !== "-"), sp = l.map(spec);
    if (c === "--version") return ok("pip 25.2");
    if (c === "list") return ok("Package               Version\n--------------------- -------\n" + Object.entries(E.pkg).sort().map(([k, v]) => `${k.padEnd(21)} ${v}`).join("\n"));
    if (!["install", "uninstall"].includes(c)) return no(`ERROR: unknown command "${c || ""}"`);
    if (a.includes("-n") || a.includes("--name")) return no("no such option: " + (a.includes("-n") ? "-n" : "--name"), "pip không chọn môi trường bằng --name. Hãy kích hoạt môi trường trước rồi mới gõ pip install.");
    if (!l.length) return no("ERROR: You must give at least one requirement to install (see \"pip help install\")");
    if (sp.includes(null)) return no("ERROR: Invalid requirement");
    const one = sp.find((s) => s.v && s.eq === "="); if (one) return no(`ERROR: Invalid requirement: '${one.n}=${one.v}': Expected end or semicolon\nHint: = is not a valid operator. Did you mean == ?`, "pip chọn phiên bản bằng hai dấu bằng, conda dùng một dấu.");
    if (c === "uninstall") { const m = l.find((x) => !E.pkg[x]); if (m) return ok(`WARNING: Skipping ${m} as it is not installed.`); l.forEach((x) => delete E.pkg[x]); return ok("Successfully uninstalled " + l.join(" ")); }
    const r = plan(E, sp, "p");
    if (r.clash.length) r.lost.push(r.clash[0][0]);
    if (r.lost.length) return no(`ERROR: Could not find a version that satisfies the requirement ${r.lost[0]} (from versions: ${REPO[r.lost[0].split("=")[0]] ? "..." : "none"})\nERROR: No matching distribution found for ${r.lost[0]}`, tipLost(r.lost));
    const k = Object.entries(r.add); Object.assign(E.pkg, r.add);
    return ok(k.length ? "Successfully installed " + k.map(([n, v]) => `${n}-${v}`).join(" ") : `Requirement already satisfied: ${l.join(" ")}`, S.on === "base" && k.length ? "Bạn vừa cài vào base. Nên kích hoạt môi trường của dự án trước." : "");
  }
  window.CondaSim = { run, fresh, REPO, PY };
})();
