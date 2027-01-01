/* Python chạy trong trình duyệt bằng Pyodide, đặt ở luồng riêng để trang không đứng khi code chạy lâu. */
const BASE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const SETUP = `
import os, sys, io, json, base64, traceback, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
warnings.filterwarnings("ignore", message=".*deprecated in Matplotlib.*")
os.environ["MPLBACKEND"] = "AGG"
_ra = {"img": [], "px": [], "figs": []}

def _dua_hinh(*a, **k):
    import matplotlib.pyplot as plt
    for n in plt.get_fignums():
        f = plt.figure(n)
        if not f.axes and not f.texts:
            plt.close(f); continue
        b = io.BytesIO(); f.savefig(b, format="png", dpi=110, bbox_inches="tight", facecolor="white")
        _ra["img"].append(base64.b64encode(b.getvalue()).decode()); _ra["figs"].append(f); plt.close(f)

_GOI = {"NameError": "Tên này chưa được khai báo. Xem lại chính tả, chữ hoa chữ thường, và đã import thư viện chưa.",
 "SyntaxError": "Python không đọc được dòng này. Hay gặp: thiếu dấu ngoặc, dấu hai chấm hoặc dấu nháy.",
 "IndentationError": "Khoảng thụt đầu dòng chưa đều. Các dòng trong cùng một khối phải thụt bằng nhau.",
 "KeyError": "Không có khóa này trong từ điển. In ra để xem tên đúng.",
 "AttributeError": "Đối tượng này không có lệnh như vậy. Xem lại tên lệnh và kiểu dữ liệu.",
 "ModuleNotFoundError": "Thư viện này không có sẵn trong bản Python chạy trên web. Hãy chạy trên Anaconda.",
 "FileNotFoundError": "Không thấy tệp này. Trên trang có sẵn quy-che-mau.txt.",
 "ZeroDivisionError": "Đang chia cho 0. Kiểm tra trường hợp danh sách rỗng.",
 "ValueError": "Giá trị không đổi được sang kiểu cần dùng, ví dụ int('ba').",
 "IndexError": "Vượt quá cuối danh sách. Phần tử đầu có số thứ tự 0.",
 "TypeError": "Sai kiểu dữ liệu hoặc sai số tham số của lệnh."}

def _loi(e):
    dong = [f"dòng {t.lineno}" for t in traceback.extract_tb(e.__traceback__) if t.filename == "bai.py"]
    if isinstance(e, SyntaxError) and e.lineno: dong = [f"dòng {e.lineno}"]
    goi = _GOI.get(type(e).__name__, "")
    if "same first dimension" in str(e) or "shape mismatch" in str(e): goi = "Hai dãy số không cùng độ dài. Đếm lại số phần tử của x và y."
    return {"loi": f"{type(e).__name__}: {e.msg if isinstance(e, SyntaxError) else e}", "dong": dong[-1] if dong else "", "goi": goi}

def _chay(code, cham):
    _ra["img"].clear(); _ra["px"].clear(); _ra["figs"].clear()
    if "matplotlib" in sys.modules or "matplotlib" in code or ".plot" in code:
        import matplotlib, matplotlib.pyplot as plt
        plt.close("all"); matplotlib.rcdefaults(); matplotlib.use("AGG"); plt.show = _dua_hinh
    if "plotly" in code:
        import plotly.basedatatypes as pb
        pb.BaseFigure.show = lambda self, *a, **k: _ra["px"].append(self.to_json())
    g = {"__name__": "__main__"}; out = {}
    try:
        exec(compile(code, "bai.py", "exec"), g)
        if "matplotlib" in sys.modules: _dua_hinh()
    except BaseException as e:
        out = _loi(e)
    if cham:
        h = {"g": g, "figs": _ra["figs"], "loi": out.get("loi"), "code": code}
        try:
            exec(cham, h); out["cham"] = [[str(a), bool(b)] for a, b in h["kq"]]
        except Exception as e:
            out["cham_loi"] = traceback.format_exc()
    out["img"] = list(_ra["img"]); out["px"] = list(_ra["px"])
    return json.dumps(out)
`;
/* Bản tập của yfinance: cùng tên hàm, số liệu mô phỏng, không gọi ra mạng */
const YF = `
"""Bản tập của yfinance chạy trên web học. Số liệu là mô phỏng, không phải giá thật."""
import numpy as _np, pandas as _pd, zlib as _z
_G = {"AAPL": (230, .016), "MSFT": (430, .014), "TSLA": (300, .035), "GOOG": (180, .017), "FPT.VN": (110000, .015), "VNM.VN": (62000, .011), "VCB.VN": (60000, .010), "HPG.VN": (26000, .018)}
def _mot(ma, start, end, auto_adjust):
    if ma not in _G:
        print(f"1 Failed download: ['{ma}']: possibly delisted; no price data found"); return _pd.DataFrame(columns=["Open", "High", "Low", "Close", "Volume"])
    g, s = _G[ma]; r = _np.random.default_rng(_z.crc32(ma.encode()))
    d = _pd.bdate_range("2023-01-02", "2026-12-31", name="Date"); n = len(d)
    l = _np.log(g) + _np.cumsum(r.normal(.0003, s, n)); l = l - l.mean() + _np.log(g); c = _np.exp(l)
    o = _np.r_[c[0], c[:-1]] * _np.exp(r.normal(0, s / 3, n)); h = _np.maximum(o, c) * (1 + abs(r.normal(0, s / 3, n))); w = _np.minimum(o, c) * (1 - abs(r.normal(0, s / 3, n)))
    k = 0 if ma.endswith(".VN") else 2
    f = _pd.DataFrame({"Open": o, "High": h, "Low": w, "Close": c}, index=d).round(k); f["Volume"] = (r.lognormal(15, .4, n)).astype(int)
    if not auto_adjust: f.insert(4, "Adj Close", (f["Close"] * _np.linspace(.97, 1, n)).round(k))
    if start is not None: f = f[f.index >= _pd.Timestamp(start)]
    if end is not None: f = f[f.index < _pd.Timestamp(end)]
    return f
_K = {"5d": 7, "1mo": 30, "3mo": 91, "6mo": 182, "1y": 365, "2y": 730}
def _dau(start, period):
    return start if start is not None or period in (None, "max") else _pd.Timestamp("2026-12-31") - _pd.Timedelta(days=_K.get(period, 30))
def download(tickers, start=None, end=None, period=None, auto_adjust=True, progress=True, multi_level_index=True, **k):
    ds = tickers.replace(",", " ").split() if isinstance(tickers, str) else list(tickers); s = _dau(start, period or ("1mo" if start is None else None))
    f = {m: _mot(m, s, end, auto_adjust) for m in ds}
    if len(ds) == 1 and not multi_level_index: return f[ds[0]]
    t = _pd.concat(f, axis=1).swaplevel(axis=1); t.columns.names = ["Price", "Ticker"]
    return t[[c for c in ["Adj Close", "Close", "High", "Low", "Open", "Volume"] if c in t.columns.get_level_values(0)]]
class Ticker:
    def __init__(self, ma): self.ticker = ma
    def history(self, period="1mo", start=None, end=None, auto_adjust=True, **k):
        f = _mot(self.ticker, _dau(start, period), end, auto_adjust); f["Dividends"] = 0.0; f["Stock Splits"] = 0.0; return f
`;
let py, chay, buf = [], dangTai; const coGoi = new Set();
const bao = (id, t) => postMessage({ id, tt: t });
async function tai(id) {
  bao(id, "Đang tải Python. Lần đầu mất khoảng mười giây tùy mạng, các lần sau nhanh hơn.");
  const { loadPyodide } = await import(BASE + "pyodide.mjs");
  py = await loadPyodide({ indexURL: BASE });
  py.setStdout({ batched: (s) => buf.push(s) }); py.setStderr({ batched: (s) => { if (!/Matplotlib is building|font cache/.test(s)) buf.push(s); } });
  py.runPython(SETUP); py.FS.writeFile("yfinance.py", YF); chay = py.globals.get("_chay");
}
onmessage = async (e) => {
  const { id, code, cham, tep } = e.data;
  try {
    await (dangTai || (dangTai = tai(id)));
    (tep || []).forEach(([n, d]) => py.FS.writeFile(n, d));
    if (code == null) return postMessage({ id, xong: true, out: "", kq: {} });
    for (const g of ["plotly", "seaborn"]) if (!coGoi.has(g) && new RegExp("^\\s*(import|from)\\s+" + g, "m").test(code)) {
      bao(id, `Đang tải thêm ${g}.`); await py.loadPackage(["micropip"], { messageCallback() {} });
      await py.runPythonAsync(`import micropip\nawait micropip.install("${g}")`); coGoi.add(g);
    }
    if (/yfinance/.test(code)) await py.loadPackage(["numpy", "pandas"], { messageCallback() {} });
    try { await py.loadPackagesFromImports(code, { messageCallback() {}, errorCallback() {} }); } catch (x) {}
    bao(id, "Đang chạy."); buf = [];
    const r = chay(code, cham || ""); postMessage({ id, xong: true, out: buf.join("\n").slice(0, 20000), kq: JSON.parse(r) });
  } catch (x) { if (!chay) dangTai = null; postMessage({ id, xong: true, out: "", kq: { hong: String(x && x.message || x).slice(0, 300) } }); }
};
