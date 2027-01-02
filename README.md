# BCTC công ty niêm yết Việt Nam

## Cách dùng

**1. Tạo danh sách** (trong Claude Code). Nên thử vài công ty trước:

```
/bctc-build
```

Kết quả là `company_list.json`, gồm thông tin công ty, link BCTC và các nguồn đã dùng.

**2. Tải file** (trong terminal):

```
node scripts/download.mjs --dry-run                        # chỉ đếm, không tải
node scripts/download.mjs --symbols TCB,FPT --from-year 2026
node scripts/download.mjs --periods CN --scope HN          # chỉ BCTC năm, hợp nhất
node scripts/download.mjs                                  # tải tất cả
```

Tải tất cả có thể tốn hàng trăm GB. Nhấn Ctrl+C để dừng; chạy lại sẽ tải tiếp phần còn thiếu. Xem mọi tùy chọn bằng `--help`.

**3. Cập nhật** khi có quý mới hoặc link hỏng:

```
/bctc-update
```

Lệnh này bổ sung công ty và BCTC mới, thay link hỏng, rồi báo cáo thay đổi. Sau đó chạy lại bước 2.

## Lệnh hữu ích

```
node scripts/merge.mjs --status      # số báo cáo, link hỏng, kỳ còn thiếu
node scripts/merge.mjs --recheck     # kiểm tra lại link, tự đổi sang link dự phòng
node scripts/agent-view.mjs          # xem trực tiếp các agent OCR tại http://127.0.0.1:4777
```

Trang xem agent liệt kê mọi agent do `node scripts/pdf-md.mjs ocr` chạy (đang chạy và đã xong), kèm prompt, từng lệnh, kết quả, token và chi phí. Có thể đổi cổng, ví dụ `node scripts/agent-view.mjs 5000`. Nhật ký nằm ở `.bctc-work/ocr-log/transcripts/` và không tự xóa.

## Lưu ý

- Không nên sửa tay `company_list.json` khi script đang chạy.
- `downloaded: true` nghĩa là **đã từng tải**, không phải file còn trong `bctc/`. Báo cáo của tất cả công ty quá nặng nên file có thể đã được chủ động xóa; thiếu file là bình thường, không phải lỗi. Script sẽ bỏ qua các file này. Chỉ khi thật sự muốn tải lại mới đổi thành `false`.
- Báo "Không khóa được": nếu không còn script nào chạy, xóa `company_list.json.lock`.
- `.bctc-work/` chứa file tạm, bản sao lưu và báo cáo thay đổi.
