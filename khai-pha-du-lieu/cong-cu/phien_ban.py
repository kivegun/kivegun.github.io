"""Gắn số phiên bản (?v=...) vào mọi tệp .js, .css mà các trang HTML nạp.

Số phiên bản lấy từ nội dung tệp, nên tệp đổi thì đường dẫn đổi và trình duyệt
không dùng lại bản cũ trong bộ nhớ đệm. Chạy trước mỗi lần đẩy lên GitHub:

    python3 khai-pha-du-lieu/cong-cu/phien_ban.py
"""
import hashlib
import re
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
MAU = re.compile(r'(src|href)="([^":?]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"')


def gan(trang):
    def thay(m):
        tep = (trang.parent / m[2]).resolve()
        if not tep.is_file():
            raise SystemExit(f"{trang.relative_to(GOC)}: không có tệp {m[2]}")
        return f'{m[1]}="{m[2]}?v={hashlib.sha1(tep.read_bytes()).hexdigest()[:8]}"'

    cu = trang.read_text(encoding="utf-8")
    moi = MAU.sub(thay, cu)
    if moi != cu:
        trang.write_text(moi, encoding="utf-8")
        print("đã gắn", trang.relative_to(GOC))


for trang in sorted(GOC.rglob("*.html")):
    gan(trang)
