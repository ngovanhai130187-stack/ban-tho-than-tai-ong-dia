# Bàn Thờ Thần Tài - Ông Địa Thư Giãn

Ứng dụng nhỏ trên màn hình Windows giúp giảm căng thẳng: thắp hương, gõ mõ, đọc kinh, hít thở và dâng lễ.
Chạy offline, chỉ dùng mạng để xem và tải bản mới: hình 3D kết xuất sẵn, âm thanh tổng hợp bằng Web Audio, font chữ nhúng sẵn.

## Chạy thử

Cần [Node.js](https://nodejs.org) bản 22.12 trở lên.

```bash
npm install
npm start
```

## Đóng gói ra file .exe

```bash
npm run build
```

Kết quả nằm trong `dist/`:

- `BanThoThanTai-Setup.exe`: bộ cài đặt, tạo shortcut ngoài Desktop và Start Menu, gỡ được trong Settings của Windows.
- `BanThoThanTai-portable.exe`: chạy ngay, không cần cài đặt.

Chỉ build một loại: `npm run build:setup` hoặc `npm run build:portable`.

- Lần build đầu cần mạng để tải Electron và công cụ đóng gói.
- File chưa có chữ ký số nên Windows SmartScreen có thể cảnh báo: chọn **More info → Run anyway**.
- Mỗi lần mở, bản portable tự giải nén nên có thể mất vài giây.

## Hình 3D

Bàn thờ được dựng bằng Blender trong `art3d/` rồi kết xuất sẵn thành các lớp ảnh ở `src/renderer/img/`, nên ứng dụng
không cần card đồ họa mạnh. Muốn sửa hình: đổi `art3d/scene.py`, rồi chạy

```bash
pip install bpy fonttools brotli pillow
python art3d/render.py --out src/renderer/img
```

Thêm `--only le-pig le-tea` để chỉ làm lại vài lớp.

## Cập nhật

Ứng dụng tự xem có bản mới không khi bạn mở nó và mỗi 12 giờ. Có thì nó báo; bấm **Cập nhật ngay** là tải và
cài ngay trong ứng dụng, mọi lựa chọn giữ nguyên. Nguồn tải là trang Releases của kho này, nên kho cần để công khai.

### Phát hành bản mới

1. Tăng `version` trong `package.json` (dùng chung cho Windows và Android).
2. Đẩy lên nhánh `main`. GitHub Actions tự kiểm thử, build và đăng lên Releases.

Lần đầu cần thêm hai secret ở *Settings → Secrets and variables → Actions*: `ANDROID_KEYSTORE_BASE64`
(file `.jks` mã hóa base64) và `ANDROID_KEYSTORE_PASSWORD`.

## Bản Android (.apk)

Cần JDK 17+, Android SDK (platform 35, build-tools 35) và Gradle 8.13+.

```bash
cd android
gradle assembleRelease
```

Kết quả: `android/app/build/outputs/apk/release/app-release.apk`. Hỗ trợ Android 8.0 trở lên.
Chép vào điện thoại, mở file và cho phép "Cài ứng dụng không rõ nguồn gốc".

Khóa ký nằm ở `android/keystore.properties` và file `.jks`, không đưa lên git. Hãy cất giữ hai file này:
thiếu chúng, bản mới không cài đè lên bản cũ được. Nếu không có, bản build dùng khóa debug của máy.

## Cách dùng

| Thao tác | Cách làm |
| --- | --- |
| Thắp hương | Bấm bát hương hoặc nút **Thắp hương** (5, 15 hoặc 30 phút, chọn trong Cài đặt) |
| Gõ mõ | Bấm vào mõ hoặc nhấn **Space**; **Tự động gõ** có thanh chỉnh nhịp |
| Đọc kinh / thư giãn | Nút **Đọc kinh**; bấm vào khung chữ để sang câu tiếp |
| Hít thở 4-4-4 | Nút **Thở 4-4-4**; **Esc** để dừng |
| Dâng lễ | Nút **Dâng lễ**: 11 món (hoa cúc, mâm ngũ quả, chuối, trà, cà phê sữa đá, trà sữa, bánh bao, bánh chưng, xôi gấc, heo quay, thỏi vàng); **Dâng đủ mâm** bày tất cả, **Dọn bàn thờ** để dọn. Mâm lễ giữ đến hết ngày |
| Nhạc nền | Nút **♪** trên thanh tiêu đề để bật/tắt. Trong **Cài đặt**: *Tụng niệm không lời*, *Thiền tĩnh lặng*, hoặc chọn file .mp3 của bạn (ví dụ Chú Đại Bi) |
| Âm lượng, nhạc riêng, độ trong suốt | Nút **Cài đặt** |
| Phóng to, thu nhỏ | Kéo mép hoặc góc cửa sổ như cửa sổ Windows thường (từ 50% đến 200%, luôn giữ đúng tỷ lệ), hoặc chọn cỡ trong **Cài đặt** |
| Đưa vào góc màn hình | Kéo tới gần mép rồi thả, cửa sổ tự hút sát vào; hoặc bấm mũi tên **Đưa vào góc** trong **Cài đặt** |
| Ghim, tắt tiếng, thu xuống khay, thoát | Các nút trên thanh tiêu đề (kéo thanh này để di chuyển) |

Chuột phải vào biểu tượng ở khay hệ thống: Hiện/Ẩn, Tắt tiếng nhanh, Ghim trên cùng, Kích thước, Đưa vào góc, Thoát.
Bộ đếm, cài đặt, vị trí và kích thước cửa sổ được lưu trong `%APPDATA%\BanThoThanTai`.

## Cấu trúc

```
src/main/       cửa sổ, khay hệ thống, chọn file nhạc
android/        vỏ Android (WebView), dùng chung src/renderer
src/renderer/   giao diện: index.html, css/, fonts/, js/
build/          biểu tượng ứng dụng
scripts/        vẽ lại biểu tượng (npm run icons)
art3d/          mô hình 3D của bàn thờ (Blender) và lệnh kết xuất
test/           kiểm thử tự động trên ứng dụng thật (npm test)
```

Thêm hoặc sửa câu kinh: `src/renderer/js/sutra.js`. Sửa câu chữ khi gõ mõ: `src/renderer/js/mo.js`.
