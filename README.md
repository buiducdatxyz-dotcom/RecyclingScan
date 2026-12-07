# Hướng Dẫn Cài Đặt và Chạy Ứng Dụng RecycleScan

Dự án này là ứng dụng web React + Vite + Tailwind CSS mô phỏng giao diện di động nhận diện mã tái chế 5 loại vật liệu (Nhựa, Kim loại, Giấy, Vải, Thủy tinh).

---

## 1. Yêu cầu hệ thống

Trước khi bắt đầu, máy tính của bạn cần cài đặt:
- **Node.js** phiên bản từ `18.x` hoặc `20.x` trở lên (Khuyến nghị bản LTS mới nhất tải tại: [https://nodejs.org](https://nodejs.org))
- **Visual Studio Code** (VS Code)

---

## 2. Các bước cài đặt và chạy trên VS Code

### Bước 1: Mở thư mục dự án trong VS Code
1. Giải nén file `.zip` bạn đã tải về.
2. Mở **Visual Studio Code**.
3. Chọn **File** -> **Open Folder...** (hoặc nhấn `Ctrl + K Ctrl + O`).
4. Chọn đúng thư mục vừa giải nén (thư mục chứa file `package.json`).

### Bước 2: Mở Terminal trong VS Code
- Nhấn tổ hợp phím: `Ctrl + \`` (dấu huyền cạnh phím số 1) hoặc vào menu **Terminal** -> **New Terminal**.

### Bước 3: Cài đặt các thư viện (dependencies)
Trong cửa sổ Terminal, gõ lệnh sau và nhấn **Enter**:
```bash
npm install --legacy-peer-deps
```
*(Hoặc `npm install`. Thêm cờ `--legacy-peer-deps` giúp tránh xung đột kiểm tra phiên bản nghiêm ngặt của npm trên Windows)*.

### Bước 4: Khởi động ứng dụng
Sau khi cài đặt xong, chạy lệnh:
```bash
npm run dev
```

Terminal sẽ xác nhận máy chủ Express đang chạy và hiển thị đường link truy cập:
```text
  Server running on http://0.0.0.0:3000
```

### Bước 5: Mở ứng dụng trên trình duyệt
- Nhấn giữ phím `Ctrl` và click chuột vào link `http://localhost:3000/` trong Terminal, hoặc mở trình duyệt Chrome/Edge và dán link `http://localhost:3000/` vào thanh địa chỉ.

**Lưu ý:** Hàng chờ duyệt cần API Express. Chạy `npm run dev` khi phát triển; sau khi build, chạy `npm start`. Lệnh `npm run preview` của dự án cũng build rồi khởi chạy Express. Không dùng `vite preview` hoặc máy chủ tĩnh để mở app vì chúng chỉ trả giao diện HTML, không xử lý API `/api/admin/...`.

### Cấu hình Roboflow
1. Tạo khóa inference mới trong Roboflow nếu khóa cũ từng được đưa vào mã nguồn hoặc chia sẻ.
2. Tạo file `.env` từ `.env.example`, rồi đặt khóa mới vào `ROBOFLOW_API_KEY` trong file `.env`.
3. App mặc định gọi model `dieu-hoang-2updi/gannhan-u30hc-9-yolo26s-seg-t1`. Một lượt quét gửi ảnh gốc, tối đa 5 vùng chồng lấn và tối đa 2 vùng cận cảnh để xác minh ứng viên yếu. Giữ `ROBOFLOW_CONFIDENCE=26` để ứng dụng nhận được các ứng viên này. Khởi động lại máy chủ sau khi đổi `.env`.
4. Khởi động lại `npm run dev` sau khi thay đổi biến môi trường.

Khóa chỉ được dùng trên máy chủ qua `/api/roboflow-predict`; không đưa khóa vào mã React hoặc biến `VITE_*`. Ảnh quét được gửi trực tiếp tới model Roboflow đã huấn luyện. Nếu cần workflow cũ, đặt `ROBOFLOW_INFERENCE_MODE=workflow` và cấu hình `ROBOFLOW_WORKFLOW_URL`.

Nếu ứng dụng báo HTTP 401 hoặc khóa chưa có quyền chạy suy luận, hãy tạo API key có quyền **Serverless Inference / Model Inference** trong đúng workspace chứa model, cập nhật `ROBOFLOW_API_KEY` trong `.env`, rồi khởi động lại `npm run dev`. Chỉ thấy `roboflowConfigured: true` nghĩa là máy chủ có khóa; điều đó chưa xác nhận Roboflow đã cấp quyền cho model.

---

## 3. Các lỗi thường gặp và cách xử lý

### Lỗi 1: `npm: command not found` hoặc `npm is not recognized`
- **Nguyên nhân:** Máy tính của bạn chưa cài đặt Node.js hoặc chưa thêm vào biến môi trường PATH.
- **Cách khắc phục:** 
  1. Vào [https://nodejs.org](https://nodejs.org) tải bản **LTS** về và cài đặt.
  2. Tắt hoàn toàn VS Code và mở lại.

### Lỗi 2: `Execution of scripts is disabled on this system` (Lỗi PowerShell trên Windows)
- **Nguyên nhân:** Chính sách bảo mật của PowerShell chặn chạy script.
- **Cách khắc phục:**
  1. Mở PowerShell bằng quyền Admin (Run as Administrator).
  2. Gõ lệnh:
     ```powershell
     Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
     ```
  3. Chọn `Y` rồi mở lại terminal VS Code và chạy lại `npm run dev`.
  *Hoặc:* Chuyển terminal trong VS Code từ **PowerShell** sang **Command Prompt (cmd)**.

### Lỗi 3: Cổng 3000 bị chiếm dụng (Port 3000 is in use)
- Nếu cổng 3000 đang được dùng bởi ứng dụng khác, bạn có thể chạy:
  ```bash
  npx vite --port 3001
  ```
  sau đó truy cập `http://localhost:3001/`.

---

## 4. Cập nhật Ảnh Ký Hiệu Tái Chế

Ảnh ký hiệu trong bộ sưu tập là ảnh chuẩn cố định; giao diện không cho người dùng thay hoặc đặt lại ảnh. Để cập nhật ảnh cho toàn bộ ứng dụng:

1. Chuẩn bị ảnh ký hiệu mới (khuyến nghị nền trong suốt PNG hoặc SVG).
2. Thay ảnh tương ứng trong `public/symbols/`, giữ nguyên tên file mà ứng dụng đang tham chiếu.
3. Mở `src/data/recycleData.ts` trong VS Code. Nếu đổi tên file, cập nhật `imageUrl` của mã tương ứng, ví dụ:
   ```ts
   {
     id: 'pet-01',
     code: 'PET',
     number: '01',
     name: 'PET (Polyethylene Terephthalate)',
     fullName: 'Nhựa Polyethylene Terephthalate',
     category: 'plastic',
     categoryName: 'Nhựa',
     description: '...',
     recyclability: 'Dễ tái chế',
     commonItems: ['Chai nước khoáng', 'Chai nước có ga'],
     imageUrl: '/symbols/pet-01.png'
   },
   ```
4. Build lại hoặc khởi động lại ứng dụng. Nếu trình duyệt vẫn hiện ảnh cũ, tải lại trang để làm mới ảnh đã lưu trong bộ nhớ đệm.

---

## 5. Quyền truy cập camera trên web

- Mở **Quét mã** để trình duyệt yêu cầu quyền camera. Nếu đã chặn, mở quyền của trang trong cài đặt Safari hoặc Chrome rồi thử lại.
- Khi dùng điện thoại, mở app bằng địa chỉ HTTPS được trình duyệt tin cậy. Địa chỉ HTTP qua IP của máy tính trong mạng nội bộ không mở được camera trực tiếp. Nếu chạy trên chính máy tính, `http://localhost:3000` vẫn dùng được.
- Nếu camera trực tiếp không hoạt động, bấm **Chụp ảnh bằng camera thiết bị** hoặc **Sử dụng hình ảnh có sẵn** để quét ảnh.

---

## 6. Nếu bạn muốn chạy dưới dạng ứng dụng Flutter (Mobile App thật)
Nếu mục tiêu của bạn là chạy ứng dụng Flutter trên máy ảo Android/iOS:
1. Mở ứng dụng trên web, nhấn nút **Mã Flutter** (icon điện thoại / code ở góc trên).
2. Bạn có thể sao chép toàn bộ mã nguồn Flutter (`pubspec.yaml`, `main.dart`, các widget) vào một project Flutter mới tạo (`flutter create recycle_scan`).

## 7. Góp ý ảnh quét để cải thiện mô hình

Sau mỗi lần quét, chọn mã đúng trong mục **Mã bạn xác nhận**. Khi lưu mẫu, người dùng có hai lựa chọn riêng: cho phép lưu ảnh vào hàng chờ trên máy chủ ứng dụng và (nếu muốn) đồng ý cho quản trị viên tải ảnh đã duyệt lên Roboflow. Việc gửi lên Roboflow không diễn ra tự động.

- Ảnh mẫu: `data/scan-learning/pending/`
- Nhãn và mã đã xác nhận: `data/scan-learning/labels.jsonl`
- Trạng thái duyệt/tải lên: `data/scan-learning/reviews.json`
- Thư mục dữ liệu này đã được thêm vào `.gitignore` để không commit ảnh người dùng.

### Thiết lập hàng chờ quản trị

Thêm các biến dưới đây vào `.env` (không commit file này), thay workspace/project bằng slug đích và tạo một chuỗi bí mật dài riêng cho trang quản trị:

```env
SCAN_REVIEW_ADMIN_TOKEN=your_long_random_admin_secret
ROBOFLOW_DATASET_WORKSPACE=your-workspace-slug
ROBOFLOW_DATASET_PROJECT=your-segmentation-project-slug
```

Khóa upload cần quyền ghi ảnh vào project đích. Có thể dùng `ROBOFLOW_API_KEY` nếu khóa đó có quyền này hoặc đặt riêng `ROBOFLOW_UPLOAD_API_KEY` để giữ khóa inference tách biệt. Khởi động lại máy chủ sau khi sửa `.env`, rồi mở **Cài đặt → Duyệt mẫu nhận diện** và nhập `SCAN_REVIEW_ADMIN_TOKEN`. Quản trị viên có thể xem ảnh, duyệt hoặc từ chối. Nút **Tải mẫu đã duyệt lên Roboflow** chỉ hoạt động khi người gửi đã bật lựa chọn đồng ý chia sẻ, mẫu được duyệt và project đích được cấu hình.

Hai slug workspace/project lấy từ URL trang project Roboflow. Ví dụ URL dạng `app.roboflow.com/dieu-hoang-2updi/gannhan-u30hc/...` thì `ROBOFLOW_DATASET_WORKSPACE=dieu-hoang-2updi` và `ROBOFLOW_DATASET_PROJECT=gannhan-u30hc`. Mã quản trị không lấy từ Roboflow; tự tạo trong PowerShell bằng `([guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N"))`, rồi dán kết quả vào `SCAN_REVIEW_ADMIN_TOKEN` trong `.env`. Không gửi token hoặc API key lên chat.

### Kiểm tra hàng chờ

1. Quét ảnh có một ký hiệu, chọn mã đúng, đồng ý lưu cục bộ; nếu muốn kiểm tra upload thì bật thêm ô đồng ý chia sẻ Roboflow, rồi nhấn **Lưu mẫu nhận diện**.
2. Mở **Cài đặt → Duyệt mẫu nhận diện**, nhập token quản trị, mở ảnh để kiểm tra rồi nhấn **Duyệt**.
3. Trong mục **Đã duyệt**, nhấn **Tải mẫu đã duyệt lên Roboflow**. Mở project đã cấu hình để thấy ảnh trong khu vực chờ gán nhãn; với project segmentation, cần vẽ/chỉnh mặt nạ cho ký hiệu trước khi đưa vào phiên bản huấn luyện.

Mẫu được chuyển vào project Roboflow theo dạng ảnh chờ gán nhãn, kèm mã xác nhận trong metadata. Ảnh hiện chưa có polygon/mặt nạ cho từng ký hiệu, nên với project segmentation người duyệt cần hoàn thiện vùng chú giải trong Roboflow trước khi tạo phiên bản dữ liệu và huấn luyện. Mẫu cũ không có lựa chọn đồng ý chia sẻ nên sẽ bị chặn tải lên. Tránh lưu ảnh có mặt người, giấy tờ hoặc thông tin riêng tư. Dữ liệu cục bộ nằm trên ổ đĩa máy chủ; nếu triển khai trên dịch vụ có ổ đĩa tạm thời, hãy cấu hình ổ đĩa bền vững và sao lưu.

## 8. Điểm và thời gian trong mini game

Mini game **Bóng phân loại** tính điểm bằng số bóng rác đã vỡ. Mỗi ván có giới hạn **3 phút**; hết giờ thì kết thúc. Bộ đếm dừng khi tạm nghỉ và kỷ lục lưu số bóng vỡ cao nhất.

## 9. Thử nghiệm nhận diện theo nhóm vật liệu trên Google Colab

Notebook [`notebooks/recycle-family-colab.ipynb`](notebooks/recycle-family-colab.ipynb) tạo baseline segmentation bằng cách gộp các nhãn Roboflow vào 7 nhóm vật liệu. Các nhãn mơ hồ hoặc chưa được hỗ trợ được liệt kê và bỏ qua, thay vì đoán mã. Notebook giữ tập test riêng, báo mAP segmentation và top-1 theo ảnh ở cấp nhóm; các chỉ số này không chứng minh nhận diện đúng mã cụ thể.

1. Mở notebook bằng Google Colab và chọn **Runtime → Change runtime type → T4 GPU** nếu tài khoản có GPU.
2. Thêm `ROBOFLOW_API_KEY` trong mục **Secrets** của Colab, bật quyền cho notebook; hoặc nhập khóa vào ô nhập ẩn khi được hỏi. Không ghi khóa vào notebook hay gửi khóa qua chat.
3. Chạy lần lượt các ô. Mặc định notebook tải dataset `dieu-hoang-2updi/gannhan-u30hc`, version 8. Nếu slug hoặc version khác trên Roboflow, sửa biến cấu hình đầu notebook.
4. Nếu GPU hết bộ nhớ, giảm kích thước ảnh huấn luyện từ `960` xuống `768` hoặc `640`. Dùng dữ liệu test riêng có đủ ảnh từng nhóm để đánh giá yêu cầu 70%; không coi mAP là phần trăm ảnh nhận diện đúng.

Colab giúp thử huấn luyện linh hoạt và có thể tận dụng GPU, nhưng không bù được ảnh thiếu hoặc nhãn sai. Notebook chưa thay model Roboflow mà ứng dụng đang gọi. OCR trong notebook là thử nghiệm để xem số/chữ trên ký hiệu có đọc được không; chỉ nên nối OCR vào app sau khi đánh giá trên ảnh thực tế và kiểm tra thủ công các mã dự đoán.

