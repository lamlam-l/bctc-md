---
name: bctc-pdf-to-md
description: Chuyển (OCR) toàn bộ file PDF báo cáo tài chính trong bctc/<MÃ>/ sang Markdown trong bctc-md/<MÃ>/, giữ nguyên văn bản gốc. Dùng khi cần đổi BCTC của một hay nhiều công ty từ PDF sang md, ví dụ /bctc-pdf-to-md FPT VCB VNM. Bắt buộc có ít nhất một mã công ty.
argument-hint: <MÃ> [MÃ...]
---

# Chuyển BCTC từ PDF sang Markdown

Các mã cần chuyển: `$ARGUMENTS`

**Không có mã nào thì dừng ngay**, trả lời: `Lỗi: phải có tên công ty. Ví dụ: /bctc-pdf-to-md FPT VCB VNM`. Không tự đoán mã.

Mỗi `bctc/<MÃ>/<tên>.pdf` thành một `bctc-md/<MÃ>/<tên>.md` cùng tên. Mỗi thư mục `bctc-md/<MÃ>/` có `files.txt` liệt kê tên mọi file `.md` trong đó, mỗi dòng một tên, không ghi gì thêm. AI đọc báo cáo dựa vào danh sách này để tìm file, nên nó phải luôn đủ và đúng.

## Bước 1: Liệt kê file cần làm

```
node scripts/pdf-md.mjs todo FPT VCB VNM
```

Script in số trang và thư mục tạm của từng PDF chưa có `.md`. File đã có `.md` thì giữ nguyên, không OCR lại. Làm mọi PDF trong danh sách, trừ file `_EN` đã có file `_VI` cùng báo cáo và cùng loại. Script báo có file nén chưa giải nén thì chạy lệnh nó gợi ý; còn file có tên chưa chuẩn sau `__` thì chạy skill `bctc-rename` trước.

## Bước 2: Chạy OCR

Một lệnh làm trọn phần còn lại. **Chạy nền** (`run_in_background`), vì công ty nhiều file mất từ vài chục phút trở lên:

```
node scripts/pdf-md.mjs ocr FPT VCB VNM
```

Script tự làm lần lượt cho từng công ty:

1. Quét mọi trang bằng Tesseract, tìm trang giống nhau giữa các file, OCR trang mẫu trước để file khác dùng lại.
2. Chia mỗi PDF thành các nhóm **tối đa 8 trang**, mỗi nhóm một agent `bctc-ocr` mới (Haiku), 6 agent cùng lúc.
3. Trang thiếu, sai định dạng, hoặc agent khai có số không đọc trực tiếp từ ảnh thì giao agent mới làm lại, tối đa 3 lượt.
4. PDF nào đủ trang thì ghép ngay thành `.md` và cập nhật `files.txt`. Mô tả trang dài quá 40 từ chỉ là cảnh báo, không cần sửa.
5. In phần `=== TÓM TẮT ===`: file đã xong, token và chi phí ước tính (lần này và cộng dồn), các điều cần báo người dùng.

Quy tắc OCR nằm trong `.claude/agents/bctc-ocr.md`; muốn đổi cách chép thì sửa ở đó.

### Agent chính chỉ chờ

**Bắt buộc**, để không tốn token: mỗi lượt trả lời đều đọc lại cả cuộc trò chuyện.

- Chạy lệnh xong thì báo người dùng một câu rồi dừng lượt. Lệnh chạy xong sẽ tự báo. Không hỏi thăm tiến độ, không đọc output giữa chừng.
- Không tự tạo subagent để OCR. Không đọc trang PDF, `pNNN.md`, bản quét hay `.md` đã ghép trước Bước 3.
- Lệnh xong thì chỉ đọc từ `=== TÓM TẮT ===` trở đi, ví dụ `sed -n '/=== TÓM TẮT ===/,$p' <file output>`.

### Khi chưa xong hết

- **Còn file chưa xong hoặc `DỪNG SỚM`**: chạy lại đúng lệnh trên một lần, trang đã xong vẫn còn. Vẫn lỗi thì báo người dùng kèm nguyên văn lỗi. Lỗi do hết hạn mức hoặc chưa đăng nhập thì không chạy lại, báo ngay.
- **Chưa có Tesseract**: hỏi người dùng cho cài theo lệnh script in ra.
- **Không tìm thấy Claude Code CLI**: báo người dùng, không chuyển sang tự tạo subagent.
- Không tự tạo `.md` bằng tay.

## Bước 3: Kiểm tra ngẫu nhiên 10 trang

Ghép xong mọi file của một công ty thì agent chính tự kiểm tra 10 trang chọn ngẫu nhiên trong các file vừa làm, không giao subagent. Trang script báo nghi ngờ hoặc không đọc được chỉ cần báo lại ở Bước 4.

**5 trang ở 3 báo cáo chính**: 2 trang cân đối kế toán, 2 trang kết quả kinh doanh, 1 trang lưu chuyển tiền tệ. Lệnh sau chọn theo dòng mô tả trang ở đầu file:

```
bc() { grep -HE '^- Trang [0-9]+:' bctc-md/FPT/*.md | grep -viE 'thuyết minh|mục lục|công văn|giải trình|kiểm toán|chính sách|ngoài (bảng|báo cáo)'; }
bc | grep -iE 'cân đối kế toán|tình hình tài chính' | shuf -n 2
bc | grep -iE 'kết quả (hoạt động|kinh doanh)' | shuf -n 2
bc | grep -iE 'lưu chuyển tiền' | shuf -n 1
```

**5 trang ở thuyết minh**: 2 trang nhiều chữ, 3 trang nhiều số. Lệnh sau in 15 trang mỗi loại, lấy lần lượt từ trên xuống 2 trang nhiều chữ và 3 trang nhiều số đầu tiên thuộc thuyết minh, bỏ qua trang bìa, công văn, báo cáo kiểm toán và 3 báo cáo chính:

```
for loai in chu so; do echo "== $loai"; awk -v loai=$loai '/^\**Trang [0-9]+\**$/{if(loai=="chu"?(w>=300&&n<10):n>=30)print FILENAME, $(0); n=w=0; next} !/^\|/{w+=NF} {n+=gsub(/[0-9]+([.,][0-9][0-9][0-9])+/,"")}' bctc-md/FPT/*.md | shuf -n 15; done
```

Trong lệnh trên, giữ nguyên cách viết `$(0)` và không dùng tham số dạng dấu đô la kèm chữ số: khi nạp skill, dạng đó bị thay bằng mã công ty.

Nên trải ra nhiều file. Loại nào không đủ trang thì lấy hết trang của loại đó rồi bù bằng trang nhiều số khác cho đủ 10.

1. Xuất ảnh từng trang rồi đọc: `pdftoppm -r 130 -f 7 -l 7 -png "<pdf>" ".bctc-work/ocr/FPT/_check"`. So với ảnh, không so với bản quét, vì subagent có thể đã chép lỗi từ bản quét.
2. **Tập trung vào số**: đúng từng chữ số, dấu âm, đúng dòng, đúng cột, đúng kỳ, đúng đơn vị tính. Bỏ qua tiểu tiết về chữ, dấu câu, in đậm, cách trình bày. Trang nhiều chữ thì xem các số, ngày, tỷ lệ, tên trong đoạn văn và xem có thiếu hay thừa đoạn nào không.
3. Sai số nào thì sửa thẳng số đó trong `.md` theo ảnh. Số có thể lặp lại ở file khác nên tìm thêm và đối chiếu.
4. Có trang sai số thì tìm tiếp lỗi cùng kiểu ở mọi file của công ty: cộng dòng con so với dòng tổng, so cùng một số giữa các kỳ (số đầu năm, kỳ trước). Chỗ lệch thì mở ảnh xem rồi mới sửa; bản gốc vẫn lệch thì giữ nguyên.

## Bước 4: Cập nhật files.txt, dọn thư mục tạm và báo cáo

Ghi lại `files.txt` cho mọi công ty vừa làm, kể cả khi không có file nào mới. Không sửa `files.txt` bằng tay:

```
node scripts/pdf-md.mjs list FPT VCB VNM
```

Chạy lại `todo`. Công ty nào `cần làm 0` thì xóa thư mục tạm của công ty đó, không cần hỏi (gồm cả ảnh subagent để lại như `_tmp`):

```
rm -rf .bctc-work/ocr/FPT
```

Còn file chưa xong thì giữ lại để làm tiếp. Không xóa `.bctc-work/scan` (bản quét, dùng lại được), `.bctc-work/tools` (Tesseract) và `.bctc-work/ocr-log` (nhật ký từng agent).

Sau đó báo theo từng công ty: số file mới chuyển, file chưa xong và lý do, các điều script liệt kê ở mục `Cần báo người dùng`. Nêu kết quả kiểm tra ngẫu nhiên: đã xem những trang nào, sai và sửa số nào. Nói rõ các trang còn lại chưa được đối chiếu. Thêm một dòng token và chi phí OCR cộng dồn lấy từ tóm tắt; đây là ước tính theo giá API, chưa gồm agent chính.

Người dùng hỏi chi phí hoặc cần dự toán cho công ty khác thì chạy lệnh sau (chỉ đọc, không OCR; không ghi mã thì tính mọi mã đã có nhật ký):

```
node scripts/pdf-md.mjs cost FPT VCB VNM
```
