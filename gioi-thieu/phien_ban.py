"""Gắn ?v=... cho js, css của trang giới thiệu, web Trực quan hóa dữ liệu, Công nghệ số, Quản trị CSDL và Học máy.
Web Khai phá dữ liệu có bản riêng trong cong-cu/. Chạy cả hai trước khi đẩy lên GitHub:

    python3 gioi-thieu/phien_ban.py
"""
import hashlib
import re
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
MAU = re.compile(r'(src|href)="([^":?]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"')


def ma(tep):
    return hashlib.sha1(tep.read_bytes()).hexdigest()[:8]


def gan(trang):
    def thay(m):
        tep = (trang.parent / m[2]).resolve()
        if not tep.is_file():
            raise SystemExit(f"{trang.relative_to(GOC)}: không có tệp {m[2]}")
        return f'{m[1]}="{m[2]}?v={ma(tep)}"'

    cu = trang.read_text(encoding="utf-8")
    moi = MAU.sub(thay, cu)
    if moi != cu:
        trang.write_text(moi, encoding="utf-8")
        print("đã gắn", trang.relative_to(GOC))


# Tệp Python chạy nền do python.js nạp, không nằm trong thẻ script nên gắn riêng
WEB = ["truc-quan-hoa", "cong-nghe-so", "quan-tri-csdl", "hoc-may"]
for w in WEB:
    p = GOC / w / "assets/python.js"
    if p.is_file():
        s = p.read_text(encoding="utf-8")
        p.write_text(re.sub(r'may-python\.js\?v=\w+', "may-python.js?v=" + ma(p.parent / "may-python.js"), s), encoding="utf-8")
for trang in [GOC / "index.html", *(t for w in WEB for t in sorted((GOC / w).rglob("*.html")))]:
    gan(trang)
