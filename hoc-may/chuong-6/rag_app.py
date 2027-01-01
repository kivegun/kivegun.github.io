"""Ứng dụng hỏi đáp tài liệu có giao diện, dùng lại các hàm trong rag_day_du.py.

Đặt hai tệp cùng thư mục, rồi:
  pip install streamlit
  streamlit run rag_app.py
"""
import tempfile
from pathlib import Path

import streamlit as st

import rag_day_du as r

st.set_page_config(page_title="Hỏi đáp tài liệu", layout="wide")
st.title("Hỏi đáp tài liệu bằng RAG")


@st.cache_resource(show_spinner="Đang cắt đoạn và lập chỉ mục...")
def chi_muc(ten, noi_dung):
    with tempfile.TemporaryDirectory() as thu_muc:
        tep = Path(thu_muc) / ("tep" + Path(ten).suffix)
        tep.write_bytes(noi_dung)
        doan = r.cat(r.nap(str(tep)))
    return doan, (r.lap_chi_muc(doan) if doan else None)


with st.sidebar:
    tep = st.file_uploader("Tài liệu (.txt, .pdf)", type=["txt", "pdf"])
    k = st.slider("Số đoạn đưa vào câu lệnh", 1, 8, r.K)
    nguong = st.slider("Bỏ đoạn có điểm dưới", 0.0, 0.8, 0.3, 0.05)

if tep is None:
    st.info("Chọn một tài liệu ở cột bên trái để bắt đầu.")
    st.stop()

doan, V = chi_muc(tep.name, tep.getvalue())
if not doan:
    st.error("Không đọc được chữ trong tệp. PDF quét ảnh phải nhận dạng chữ (OCR) trước.")
    st.stop()
st.caption(f"{tep.name}: {len(doan)} đoạn")

cau_hoi = st.text_input("Câu hỏi")
if cau_hoi:
    ket_qua = [(i, d) for i, d in r.truy_hoi(cau_hoi, doan, V, k) if d >= nguong]
    if not ket_qua:
        st.warning("Không có đoạn nào đủ gần câu hỏi.")
        st.stop()
    cau_lenh = r.tao_cau_lenh(cau_hoi, ket_qua, doan)
    with st.spinner("Mô hình đang trả lời..."):
        st.markdown(r.tra_loi(cau_lenh))
    st.subheader("Các đoạn đã dùng")
    for s, (i, d) in enumerate(ket_qua, 1):
        with st.expander(f"[{s}] đoạn {i + 1}, độ tương tự {d:.2f}", expanded=s == 1):
            st.write(doan[i])
    with st.expander("Câu lệnh gửi cho mô hình"):
        st.code(cau_lenh, language=None)
