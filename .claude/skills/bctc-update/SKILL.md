---
name: bctc-update
description: Cập nhật company_list.json đã có - bổ sung công ty mới đạt điều kiện, thay link báo cáo tài chính (BCTC) bị hỏng, thêm BCTC của quý/năm mới, rồi báo cáo thay đổi. Dùng khi cần cập nhật danh sách công ty chứng khoán Việt Nam, kiểm tra BCTC quý mới, hoặc sửa link hỏng. Nếu chưa có company_list.json, dùng bctc-build.
---

# Cập nhật company_list.json

Đọc `.claude/skills/bctc-build/SKILL.md` trước: phạm vi báo cáo (chỉ riêng và hợp nhất, từ năm 2025, không lấy 6 tháng), nguyên tắc, cách chọn nguồn, cách phân loại và định dạng patch đều dùng chung. **Chỉ bổ sung, không xóa** công ty hay báo cáo; không sửa tay `company_list.json`.

## 1. Sao lưu

Tạo `.bctc-work/` nếu chưa có, rồi chép `company_list.json` thành `.bctc-work/before-<YYYYMMDD-HHmm>.json`. Bản này dùng để lập báo cáo ở bước 5. Xem hiện trạng bằng `node scripts/merge.mjs --status`.

## 2. Cập nhật công ty

Lấy lại vốn hóa và KLGD của toàn thị trường, bắt đầu từ các nguồn trong `sources.companies`. Nguồn nào hỏng thì tìm nguồn thay thế và ghi vào `sources`.

Tạo patch gồm số liệu mới (`market_cap_vnd`, `avg_volume`, `as_of`) cho:
- **mọi công ty đã có**, kể cả công ty không còn đạt điều kiện. Merge vẫn giữ công ty đó, và `--status` liệt kê các mã không còn đạt;
- công ty mới đạt điều kiện. Với các công ty này, lấy BCTC từ năm 2025 như bctc-build bước 2 và 3.

Công ty đổi mã, đổi sàn, hủy niêm yết hoặc sáp nhập: ghi vào `note`.

## 3. Thêm BCTC mới

Xác định kỳ đáng lẽ đã công bố theo ngày hiện tại. Mốc gần đúng cho công ty có năm tài chính theo dương lịch:

| Kỳ | Thường có đủ sau |
|---|---|
| Q1 / Q2 / Q3 | 30/4, 30/7, 30/10 |
| Q4 | 30/1 năm sau |
| CN (kiểm toán) | cuối tháng 3 đến giữa tháng 4 năm sau |

Kiểm tra **mọi** công ty, kể cả công ty không còn đạt điều kiện:
1. Các nguồn trong `sources.files` để tìm nhanh kỳ mới; thường chỉ cần các mục mới nhất, đủ phủ từ lần cập nhật trước. Nguồn không còn dùng được thì tự tìm nguồn thay thế.
2. `ir_url` đã lưu để lấy link chính thức cho kỳ mới. Trang hỏng thì tìm lại và cập nhật `ir_url`.

Không thêm báo cáo 6 tháng (thường công bố cuối tháng 8, có nguồn ghi là "quý 2 đã soát xét").

Đưa cả các báo cáo đã có vào patch cũng không sao, merge tự khử trùng lặp. Nhiều công ty thì chia subagent như trong bctc-build.

## 4. Sửa link hỏng

```
node scripts/merge.mjs --recheck
```

Lệnh này kiểm tra mọi link, tự đổi sang link dự phòng còn sống và liệt kê link không còn dự phòng. Có thể rất lâu: chạy nền, hoặc chia bằng `--symbols TCB,FPT`.

Với link còn hỏng, tìm theo thứ tự: web công ty, các nguồn trong `sources.files`, trang công bố thông tin của sở giao dịch và cơ quan quản lý, tìm kiếm web. Ghi patch cùng `year`/`period`/`scope` rồi merge; link mới sẽ thay link hỏng. Nếu rất nhiều link của cùng một website hỏng cùng lúc, có thể web chỉ lỗi tạm hoặc đang chặn: chờ rồi kiểm tra lại.

Báo cáo có `downloaded: true` vẫn giữ nguyên trạng thái khi đổi link, không cần tải lại. Không thấy file trong `bctc/` cũng là bình thường, vì người dùng chủ động xóa bớt file cho nhẹ: không coi là lỗi, không đổi thành `false`.

## 5. Báo cáo thay đổi

```
node scripts/merge.mjs --diff .bctc-work/before-<...>.json
```

Lưu kết quả vào `.bctc-work/changes-<YYYYMMDD-HHmm>.md`, rồi tóm tắt cho người dùng:
- công ty mới, công ty không còn (hoặc trở lại) đạt điều kiện;
- báo cáo mới theo kỳ, và công ty **chưa** có kỳ mới nhất đáng lẽ đã công bố;
- link được thay, link vẫn hỏng;
- nguồn mới hoặc nguồn không còn dùng được;
- phần chưa kiểm tra được, nếu có.

Nhắc người dùng chạy `node scripts/download.mjs` để tải các báo cáo mới.
