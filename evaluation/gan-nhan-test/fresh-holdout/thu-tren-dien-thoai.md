# Kiểm thử v9 trên điện thoại

1. Khởi động lại RecycleScan sau khi cập nhật. Mở app bằng HTTPS để thử camera trực tiếp. Bạn cũng có thể dùng nút chọn ảnh trong thư viện.
2. Trước khi chạy AI, đọc mã bằng mắt và ghi nhãn thật của từng ký hiệu. Với ảnh có nhiều mã, ghi cả vị trí để phân biệt hai mã giống nhau.
3. Quét cùng một ảnh ở ngưỡng 26% và 50%. Ghi thời gian app hiển thị, số đúng, số bỏ sót và số thừa. Với camera trực tiếp, giữ nguyên góc chụp và ánh sáng nếu muốn so tốc độ.
4. Chạm vào từng khung có số để kiểm tra mã tương ứng. Chỉ xác nhận sau khi đối chiếu ảnh.
5. So tỷ lệ ký hiệu đúng trên số ký hiệu thật và tỷ lệ ảnh đúng toàn bộ. So thời gian trung vị cho mỗi mức trên cùng điện thoại và mạng. Không tính lần lỗi mạng vào thời gian quét thành công. Ghi lỗi mạng riêng.

## Ưu tiên ảnh mới

| Mã | Vì sao | Cách chụp |
|---|---|---|
| 02 HDPE | V9 bỏ sót 2/9 ký hiệu | Can hoặc chai dập nổi, bề mặt cong, mã thấp tương phản |
| 04 LDPE, 41 ALU | V9 bỏ sót mỗi mã một lần | Túi nhăn, mép lon hoặc nhôm phản sáng |
| 72 GL | Bỏ sót mẫu duy nhất trong Test | Chai thủy tinh nâu có mã nhỏ, đa dạng ánh sáng và góc |
| 06 PS, 09 ABS, 92 C/PP | Chưa có mẫu trong bộ 46 ảnh | Chụp khi đọc được số và chữ in hoặc dập nổi trên vật thật |
| 05 PP | Có hai phát hiện thừa | Chụp bao bì có hình hoặc chữ dễ nhầm với dấu tái chế |

Giữ riêng ảnh Test mới và các góc chụp của cùng sản phẩm. Chỉ đưa các ảnh ngoài Test đã duyệt vào tập huấn luyện. Ảnh của các thiết bị khác nhau và ảnh có nhiều ký hiệu đặc biệt hữu ích.

## Bảng ghi

| Ảnh | Mã đúng và vị trí | Ngưỡng | Kết quả app | Đúng / Thiếu / Thừa | Thời gian | Ghi chú |
|---|---|---:|---|---|---:|---|
| | | 26% | | | | |
| | | 50% | | | | |
