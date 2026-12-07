# Kết quả kiểm thử RecycleScan · GanNhan

Model `dieu-hoang-2updi/gannhan-u30hc-8-yolo26s-seg-t1`, ngưỡng điểm dự đoán 26%. Đánh giá 46 ảnh thuộc tập Test hiện tại của dự án GanNhan, có 57 ký hiệu gán nhãn. Nhãn và hộp chuẩn được lấy từ Roboflow. Ghép từng hộp dự đoán với tối đa một hộp chuẩn, ưu tiên hộp chồng lấn cao nhất và yêu cầu IoU ≥ 0.50.
Nhãn chuẩn bổ sung từ `ground-truth-v9.json`.

| Chỉ số | Kết quả |
|---|---:|
| Ký hiệu đọc đúng trên tổng số ký hiệu thật | 40/57 (70.2%) |
| Dự đoán đúng trên tổng số dự đoán | 40/52 (76.9%) |
| Ảnh đúng toàn bộ, không thiếu hoặc thừa ký hiệu | 26/46 (56.5%) |
| Ảnh có nhiều ký hiệu đúng toàn bộ | 5/10 (50.0%) |
| Nhầm mã sau khi ghép đúng vị trí | 7 |
| Bỏ sót ký hiệu | 10 |
| Phát hiện thừa | 5 |

## Những cặp mã bị nhầm

| Nhãn đúng | Model đọc thành | Số lần | Ảnh để đối chiếu |
|---|---|---:|---|
| 02 - HDPE | 05 - PP | 1 | [test-012](images/test-012.png) |
| 02 - HDPE | 70-GL | 1 | [test-018](images/test-018.jpg) |
| 04 - LDPE | 02 - HDPE | 1 | [test-009](images/test-009.png) |
| 21 - PAP | 22 - PAP | 1 | [test-020](images/test-020.jpg) |
| 23 - PAP | 23 - CTA | 1 | [test-001](images/test-001.png) |
| 41 - ALU | 90-C-ALU | 1 | [test-015](images/test-015.jpg) |
| 71-GL | 70-GL | 1 | [test-015](images/test-015.jpg) |

## Kết quả theo mã

| Mã | Ký hiệu thật | Đúng | Nhầm thành mã khác | Bỏ sót | Phát hiện thừa |
|---|---:|---:|---:|---:|---:|
| 04 - LDPE | 4 | 1 | 1 | 2 | 0 |
| 41 - ALU | 8 | 5 | 1 | 2 | 1 |
| 02 - HDPE | 9 | 7 | 2 | 0 | 0 |
| 84-CPAP | 3 | 1 | 0 | 2 | 0 |
| 01 - PET | 6 | 5 | 0 | 1 | 1 |
| 05 - PP | 5 | 4 | 0 | 1 | 1 |
| 21 - PAP | 6 | 5 | 1 | 0 | 0 |
| 23 - PAP | 1 | 0 | 1 | 0 | 0 |
| 71-GL | 1 | 0 | 1 | 0 | 0 |
| 72 - GL | 1 | 0 | 0 | 1 | 0 |
| 90 - C-LDPE | 3 | 2 | 0 | 1 | 0 |
| 00 | 1 | 1 | 0 | 0 | 0 |
| 07-Other | 3 | 3 | 0 | 0 | 0 |
| 20- PAP | 3 | 3 | 0 | 0 | 2 |
| 22 - PAP | 1 | 1 | 0 | 0 | 0 |
| 40 - FE | 1 | 1 | 0 | 0 | 0 |
| 70-GL | 1 | 1 | 0 | 0 | 0 |

Độ phủ các nhãn cần bổ sung: `00` có 1 ký hiệu, `23 - CTA` có 0 ký hiệu, `23 - PAP` có 1 ký hiệu, `92- CPP` có 0 ký hiệu, `93-CPP` có 0 ký hiệu. Một mẫu đúng chưa đủ để kết luận model nhận diện ổn định cho mã đó.

## Kết quả từng ảnh

| Ảnh | Nhãn chuẩn | Dự đoán | Ghi chú |
|---|---|---|---|
| [test-001](images/test-001.png) | 23 - PAP, 07-Other | 23 - CTA, 07-Other | 23 - PAP → 23 - CTA |
| [test-002](images/test-002.png) | 90 - C-LDPE, 02 - HDPE | 02 - HDPE, 90 - C-LDPE | Đúng toàn bộ |
| [test-003](images/test-003.png) | 05 - PP, 02 - HDPE, 84-CPAP | 02 - HDPE, 05 - PP | Bỏ sót 84-CPAP |
| [test-004](images/test-004.png) | 21 - PAP, 01 - PET | 21 - PAP, 01 - PET | Đúng toàn bộ |
| [test-005](images/test-005.png) | 05 - PP, 21 - PAP | 05 - PP, 21 - PAP | Đúng toàn bộ |
| [test-006](images/test-006.png) | 01 - PET | 01 - PET | Đúng toàn bộ |
| [test-007](images/test-007.png) | 01 - PET | — | Bỏ sót 01 - PET |
| [test-008](images/test-008.png) | 02 - HDPE | 02 - HDPE | Đúng toàn bộ |
| [test-009](images/test-009.png) | 04 - LDPE | 02 - HDPE | 04 - LDPE → 02 - HDPE |
| [test-010](images/test-010.png) | 84-CPAP | 84-CPAP | Đúng toàn bộ |
| [test-011](images/test-011.png) | 05 - PP | 05 - PP | Đúng toàn bộ |
| [test-012](images/test-012.png) | 02 - HDPE | 05 - PP | 02 - HDPE → 05 - PP |
| [test-013](images/test-013.jpg) | 41 - ALU, 05 - PP | 41 - ALU, 05 - PP, 41 - ALU | Thừa 41 - ALU |
| [test-014](images/test-014.jpg) | 90 - C-LDPE | 90 - C-LDPE | Đúng toàn bộ |
| [test-015](images/test-015.jpg) | 71-GL, 41 - ALU | 70-GL, 90-C-ALU | 41 - ALU → 90-C-ALU; 71-GL → 70-GL |
| [test-016](images/test-016.jpg) | 90 - C-LDPE | — | Bỏ sót 90 - C-LDPE |
| [test-017](images/test-017.jpg) | 21 - PAP, 07-Other | 21 - PAP, 07-Other | Đúng toàn bộ |
| [test-018](images/test-018.jpg) | 02 - HDPE | 70-GL | 02 - HDPE → 70-GL |
| [test-019](images/test-019.jpg) | 84-CPAP | — | Bỏ sót 84-CPAP |
| [test-020](images/test-020.jpg) | 21 - PAP, 02 - HDPE | 22 - PAP, 02 - HDPE, 20- PAP | 21 - PAP → 22 - PAP; Thừa 20- PAP |
| [test-021](images/test-021.jpg) | 21 - PAP | 21 - PAP | Đúng toàn bộ |
| [test-022](images/test-022.jpg) | 21 - PAP | 21 - PAP | Đúng toàn bộ |
| [test-023](images/test-023.jpg) | 20- PAP | 20- PAP | Đúng toàn bộ |
| [test-024](images/test-024.jpg) | 00 | 00 | Đúng toàn bộ |
| [test-025](images/test-025.jpg) | 20- PAP | 20- PAP | Đúng toàn bộ |
| [test-026](images/test-026.jpg) | 41 - ALU | — | Bỏ sót 41 - ALU |
| [test-027](images/test-027.jpg) | 41 - ALU | 41 - ALU | Đúng toàn bộ |
| [test-028](images/test-028.jpg) | 41 - ALU | 41 - ALU | Đúng toàn bộ |
| [test-029](images/test-029.jpg) | 41 - ALU | — | Bỏ sót 41 - ALU |
| [test-030](images/test-030.jpg) | 41 - ALU | 41 - ALU | Đúng toàn bộ |
| [test-031](images/test-031.jpg) | 41 - ALU | 41 - ALU | Đúng toàn bộ |
| [test-032](images/test-032.jpg) | 22 - PAP, 40 - FE | 22 - PAP, 40 - FE | Đúng toàn bộ |
| [test-033](images/test-033.jpg) | 20- PAP | 20- PAP, 20- PAP | Thừa 20- PAP |
| [test-034](images/test-034.jpg) | 72 - GL | — | Bỏ sót 72 - GL |
| [test-035](images/test-035.jpg) | 70-GL | 70-GL | Đúng toàn bộ |
| [test-036](images/test-036.jpg) | 07-Other | 07-Other | Đúng toàn bộ |
| [test-037](images/test-037.jpg) | 05 - PP | — | Bỏ sót 05 - PP |
| [test-038](images/test-038.jpg) | 04 - LDPE | — | Bỏ sót 04 - LDPE |
| [test-039](images/test-039.jpg) | 04 - LDPE | — | Bỏ sót 04 - LDPE |
| [test-040](images/test-040.jpg) | 04 - LDPE | 04 - LDPE, 01 - PET | Thừa 01 - PET |
| [test-041](images/test-041.jpg) | 01 - PET | 01 - PET | Đúng toàn bộ |
| [test-042](images/test-042.jpg) | 01 - PET | 01 - PET, 05 - PP | Thừa 05 - PP |
| [test-043](images/test-043.jpg) | 01 - PET | 01 - PET | Đúng toàn bộ |
| [test-044](images/test-044.jpg) | 02 - HDPE | 02 - HDPE | Đúng toàn bộ |
| [test-045](images/test-045.jpg) | 02 - HDPE | 02 - HDPE | Đúng toàn bộ |
| [test-046](images/test-046.jpg) | 02 - HDPE | 02 - HDPE | Đúng toàn bộ |

## Phạm vi của kết quả

Đây là lần chạy lại model trên tập Test đang được đánh dấu trong dự án, với ảnh gốc và nhãn hiện tại. Phiên bản v8 cũng báo có 46 ảnh test, nhưng chưa đối chiếu được ID từng ảnh với bản xuất v8 hoặc kiểm tra ảnh gần trùng với tập huấn luyện. Kết quả chưa đo luồng camera và xử lý ảnh trên điện thoại.

## Thu thêm ảnh để đánh giá lại

- Để ảnh chụp mới ở thư mục riêng `fresh-holdout/`. Chụp từ sản phẩm thật, ghi mã đã đọc bằng mắt và đánh dấu từng ký hiệu trong ảnh.
- Ưu tiên LDPE, ALU và 84 C/PAP vì có nhiều lượt bỏ sót trong lần chạy này. Bổ sung 92 và 93 (chưa có mẫu), cùng 00 và 23 (mỗi mã chỉ có một mẫu).
- Khi gặp nhãn 90-C-ALU, giữ nguyên chữ nhìn thấy trên bao bì và kiểm tra cách gán nhãn trong dự án trước khi gộp với nhãn khác.
- Giữ ảnh cùng sản phẩm hoặc ảnh gần trùng trong cùng một tập. Ảnh đã dành để chấm điểm nên được giữ ngoài tập huấn luyện của mọi model được so sánh.
- Nếu giảng viên chấm theo ảnh, dùng tỷ lệ ảnh đúng toàn bộ. Nếu chấm theo từng ký hiệu, dùng số ký hiệu đúng chia tổng ký hiệu thật. Ghi rõ chỉ số khi đối chiếu mốc 70%.
