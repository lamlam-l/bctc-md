# Cách truy cập báo cáo tài chính (BCTC)

Đường dẫn: `https://bctc.lamlam.io.vn/<MÃ>/<tên file>.md`, phân biệt chữ hoa/thường. Danh sách mọi file đang có: https://bctc.lamlam.io.vn/files.txt (mỗi dòng một URL). Trên web chỉ có file `.md`, không có PDF gốc.

## Tên file

- Một PDF: `<MÃ>_<KỲ>-<NĂM>_<PHẠM VI>.md`, ví dụ `https://bctc.lamlam.io.vn/VCB/VCB_CN-2025_HN.md`
- Nhiều PDF từ file nén: `<MÃ>_<KỲ>-<NĂM>_<PHẠM VI>__<LOẠI>_<NGÔN NGỮ>.md`, thêm `_2`, `_3` nếu trùng. Ví dụ `https://bctc.lamlam.io.vn/OIL/OIL_Q4-2025_R__BCTC_VI.md`

| Phần | Giá trị |
|---|---|
| MÃ | Viết hoa, có thể có số: `FPT`, `C4G` |
| KỲ | `Q1` `Q2` `Q3` `Q4`: quý, tự lập. `CN`: cả năm, thường đã kiểm toán. `Q1SX` `Q3SX`: quý đã soát xét (hiếm). `9T`: 9 tháng (hiếm). Không có báo cáo 6 tháng: xem lũy kế trong `Q2` |
| NĂM | Năm tài chính (không phải năm công bố), từ 2025. `CTD`, `HSG`, `SLS`, `TIX` lệch năm dương lịch: xem ngày kết thúc kỳ trong báo cáo |
| PHẠM VI | `HN`: hợp nhất. `R`: riêng/công ty mẹ, hoặc bộ BCTC duy nhất của công ty. Mặc định dùng `HN`, không có thì `R` |
| LOẠI | `BCTC`: báo cáo tài chính. `GIAITRINH`: công văn giải trình. `CBTT`: công văn công bố thông tin. `KHAC`: giấy tờ khác |
| NGÔN NGỮ | `VI`: tiếng Việt hoặc song ngữ. `EN`: tiếng Anh, thường chỉ có khi thiếu bản tiếng Việt |

## Tìm file

URL không hỗ trợ `*` và không liệt kê được thư mục. Tải `files.txt` rồi lọc theo mẫu (`*` là chuỗi bất kỳ) để bắt cả hai dạng tên:

```
/VCB/VCB_CN-2025_HN*.md     một báo cáo
/VCB/VCB_Q*-2026_*.md       mọi quý 2026
/*/*_CN-2025_HN*.md         mọi công ty
```

Ra nhiều file có `__` thì chọn theo LOẠI và NGÔN NGỮ; thường cần `__BCTC_VI`, không có thì `__BCTC_EN`. Có thêm `_2`, `_3`: xem **nội dung trang** ở đầu từng file để chọn. Tên chưa theo chuẩn này: cũng xem nội dung trang.

## Đọc file

- Đầu file là **nội dung trang**, mô tả từng trang. Đọc phần này trước, rồi chỉ đọc trang cần.
- Dòng `Trang N` nằm ở **cuối** trang N (tìm bằng `^Trang N$`). N là thứ tự trang trong PDF, có thể khác số in trên giấy.
- Xem đơn vị tính ở từng bảng. Số trong ngoặc đơn là số âm.
- File tạo bằng OCR, có thể sai: số quan trọng thì đối chiếu PDF gốc do công ty công bố. `[không đọc được]` là chỗ mờ, đừng đoán.

## Không thấy file

Thử phạm vi khác, rồi tìm `/<MÃ>/` trong `files.txt`. Không có dòng nào: công ty đó chưa được chuyển sang `.md`, hãy báo người dùng. Không lấy kỳ hoặc phạm vi khác thay thế mà không báo người dùng.
