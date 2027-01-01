"""RAG hỏi đáp trên tài liệu của bạn, chạy hoàn toàn trên máy cá nhân.

Học phần Học máy, Trường Đại học Kinh tế, Đại học Huế.
Trang bài học: https://kivegun.github.io/hoc-may/chuong-6/

Chuẩn bị (làm một lần):
  1. Cài Ollama từ https://ollama.com/download
  2. Trong cửa sổ lệnh:
       ollama pull embeddinggemma
       ollama pull gemma3:4b
       pip install ollama numpy pypdf
     Máy yếu thì thay gemma3:4b bằng gemma3:1b, rồi sửa MO_HINH bên dưới.
Chạy:
  python rag_day_du.py quy-che-mau.txt              hỏi đáp
  python rag_day_du.py quy-che-mau.txt --thu        đo Hit@k trên BO_THU
  python rag_day_du.py tai-lieu-cua-nhom.pdf
"""
import re
import sys
from pathlib import Path

import numpy as np
import ollama

MO_HINH = "gemma3:4b"
MO_HINH_NHUNG = "embeddinggemma"
K = 4                      # số đoạn đưa vào câu lệnh
KIEU_CAT = "dieu"          # "dieu": theo Điều, Chương, Mục; "doan": theo đoạn văn; "tu": theo số từ
CO, CHONG = 120, 30        # cỡ đoạn và phần chồng lấn khi cắt theo số từ

LOI_DAN = """Bạn là trợ lý tra cứu tài liệu.
Chỉ dùng thông tin trong phần TÀI LIỆU để trả lời.
Trả lời ngắn gọn bằng tiếng Việt, cuối mỗi ý ghi số đoạn đã dùng, ví dụ [1].
Nếu TÀI LIỆU không có thông tin, chỉ trả lời đúng một câu: "Tài liệu không nêu nội dung này."
"""

# Bộ câu hỏi thử: (câu hỏi, cụm chữ chắc chắn nằm trong đoạn có đáp án)
BO_THU = [
    ("Nghỉ học bao nhiêu thì bị cấm thi?", "vắng quá 20% số tiết"),
    ("Em bị ốm không đi thi được thì phải làm sao?", "nộp đơn hoãn thi"),
    ("Muốn xin chấm lại bài thì tốn bao nhiêu tiền?", "Lệ phí là 50.000 đồng"),
    ("Thi IELTS năm ngoái còn dùng được không?", "còn hiệu lực trong 2 năm"),
]


# 1. Nạp tài liệu
def nap(ten_tep):
    if ten_tep.lower().endswith(".pdf"):
        from pypdf import PdfReader
        return "\n".join(t.extract_text() or "" for t in PdfReader(ten_tep).pages)
    return Path(ten_tep).read_text(encoding="utf-8")


# 2. Cắt đoạn
def cat_theo_tu(van_ban, co=CO, chong=CHONG):
    tu, cac_doan = van_ban.split(), []
    for dau in range(0, len(tu), co - chong):
        cac_doan.append(" ".join(tu[dau:dau + co]))
        if dau + co >= len(tu):
            break
    return cac_doan


def cat(van_ban):
    if KIEU_CAT == "tu":
        return cat_theo_tu(van_ban)
    if KIEU_CAT == "doan":
        phan = re.split(r"\n\s*\n", van_ban)
    else:
        phan = re.split(r"\n(?=\s*(?:Điều|Chương|Mục|Bài|Phần)\s+[\dIVXLC]+|#{1,4} )", van_ban)
        if len(phan) < 4:                   # văn bản không chia Điều, Mục
            return cat_theo_tu(van_ban)
        if len(phan[0].split()) < 30:       # tên văn bản ở đầu tệp
            phan = phan[1:]
    kq = []
    for p in (p.strip() for p in phan):
        n = len(p.split())
        if n > 400:                         # phần quá dài thì cắt tiếp, giữ lại dòng đầu làm tên
            ten = p.split("\n")[0][:120]
            kq += [f"{ten}\n{x}" for x in cat_theo_tu(p)]
        elif n > 2:
            kq.append(p)
    return kq


# 3. Nhúng đoạn thành vector
def nhung(ds, mau):
    v = ollama.embed(model=MO_HINH_NHUNG, input=[mau.format(x) for x in ds]).embeddings
    v = np.array(v)
    return v / np.linalg.norm(v, axis=1, keepdims=True)


def lap_chi_muc(doan, lo=32):
    return np.vstack([nhung(doan[i:i + lo], "title: none | text: {}") for i in range(0, len(doan), lo)])


# 4. Truy hồi: tìm theo nghĩa (vector) và theo chữ (BM25), rồi trộn hai bảng xếp hạng
def tach(s):
    return re.findall(r"\w+", s.lower())


def bm25(cau_hoi, doan, k1=1.5, b=0.75):
    T = [tach(d) for d in doan]
    dai = np.array([len(t) for t in T])
    diem = np.zeros(len(doan))
    for w in tach(cau_hoi):
        tf = np.array([t.count(w) for t in T])
        df = (tf > 0).sum()
        idf = np.log(1 + (len(doan) - df + 0.5) / (df + 0.5))
        diem += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * dai / dai.mean()))
    return diem


def truy_hoi(cau_hoi, doan, V, k=K):
    """Trả về [(chỉ số đoạn, độ tương tự cosin)], đoạn nên đọc nhất đứng đầu."""
    cosin = V @ nhung([cau_hoi], "task: search result | query: {}")[0]
    tron = np.zeros(len(doan))
    for diem in (cosin, bm25(cau_hoi, doan)):
        for hang, i in enumerate(np.argsort(-diem, kind="stable"), 1):
            tron[i] += (diem[i] > 0) / (60 + hang)       # hạng càng cao, điểm cộng càng lớn
    return [(int(i), float(cosin[i])) for i in np.argsort(-tron, kind="stable")[:k]]


# 5. Ghép câu lệnh
def tao_cau_lenh(cau_hoi, ket_qua, doan):
    ngu_canh = "\n\n".join(f"[{s}] {doan[i]}" for s, (i, _) in enumerate(ket_qua, 1))
    return f"{LOI_DAN}\nTÀI LIỆU:\n{ngu_canh}\n\nCÂU HỎI: {cau_hoi}"


# 6. Sinh câu trả lời
def tra_loi(cau_lenh):
    kq = ollama.chat(model=MO_HINH, messages=[{"role": "user", "content": cau_lenh}],
                     options={"temperature": 0, "num_ctx": 8192})
    return kq.message.content.strip()


# 7. Đo khâu truy hồi
def do_hit(doan, V):
    gon = [" ".join(d.split()).lower() for d in doan]
    hang = []
    for cau_hoi, cum in BO_THU:
        thu_tu = [i for i, _ in truy_hoi(cau_hoi, doan, V, len(doan))]
        h = next((h for h, i in enumerate(thu_tu, 1) if cum.lower() in gon[i]), 0)
        hang.append(h)
        print(f"  hạng {h or 'không có'}: {cau_hoi}")
    for k in range(1, 6):
        print(f"Hit@{k} = {sum(0 < h <= k for h in hang) / len(hang):.2f}")


if __name__ == "__main__":
    tham_so = [a for a in sys.argv[1:] if a != "--thu"]
    ten_tep = tham_so[0] if tham_so else "quy-che-mau.txt"
    doan = cat(nap(ten_tep))
    if not doan:
        sys.exit("Không đọc được chữ trong tệp. PDF quét ảnh phải nhận dạng chữ (OCR) trước.")
    print(f"{ten_tep}: {len(doan)} đoạn. Đang lập chỉ mục...")
    V = lap_chi_muc(doan)
    if "--thu" in sys.argv:
        do_hit(doan, V)
        sys.exit()
    print("Xong. Gõ câu hỏi, Enter trống để thoát.")
    while cau_hoi := input("\nHỏi: ").strip():
        ket_qua = truy_hoi(cau_hoi, doan, V)
        print("Đáp:", tra_loi(tao_cau_lenh(cau_hoi, ket_qua, doan)))
        for s, (i, d) in enumerate(ket_qua, 1):
            print(f"  [{s}] {d:.2f}  {doan[i][:70].replace(chr(10), ' ')}...")
