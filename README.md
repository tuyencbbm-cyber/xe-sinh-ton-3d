# Xe Sinh Tồn 3D

Game sinh tồn 3D chơi ngay trên trình duyệt (điện thoại hoặc máy tính). Bạn sống trên một chiếc nhà di động: lái xe khắp nơi, chặt cây, đập đá, chế tạo đồ, mua nội thất cho xe, và chống chọi với zombie trồi lên mỗi đêm giữa mưa giông.

## Tính năng

- Tạo nhân vật nam hoặc nữ: chỉnh gương mặt, màu da, kiểu tóc, màu tóc, râu, bộ đồ, màu đồ, mũ, áo choàng, phụ kiện (hào quang, vòng hoa, vương miện, sừng, tai mèo, cánh thiên thần, cánh ác quỷ, cánh tiên, ba lô, kính...)
- Lái nhà di động, đổ xăng, sửa xe, lắp nội thất: giường, sofa, tủ lạnh, bếp ga, bồn nước, bàn thợ, toilet, giáp thép, đèn LED, pin mặt trời
- Ngày và đêm, trời nắng, mưa, giông có sấm sét
- Zombie và bộ xương xuất hiện ban đêm, cháy dưới nắng
- Vũ khí: dao găm (có sẵn từ đầu) và súng lục (mua ở trạm xăng)
- Sinh tồn: máu, no bụng, nước, năng lượng, nhu cầu vệ sinh
- Chạy (giữ cần điều khiển 2 giây), nhảy, ngồi nghỉ
- NPC: chủ trạm xăng, người lang thang giao nhiệm vụ, có thể thuê đồng đội
- Tự lưu tiến trình trên trình duyệt

## Cách chơi

**Điện thoại:** game tự xoay ngang. Kéo nửa trái màn hình để đi hoặc lái xe (giữ 2 giây sẽ tự chạy), vuốt nửa phải để xoay camera. Các nút: Chém/Bắn, Nhảy, Hành động, Lên xe, Túi đồ, Chạy, Ngồi, đổi Dao/Súng.

**Máy tính:**

| Phím | Tác dụng |
|---|---|
| W A S D | Đi / lái xe |
| Shift | Chạy |
| Space | Nhảy |
| J | Chém / bắn |
| Q | Đổi dao / súng |
| E | Hành động (chặt cây, đập đá, nói chuyện...) |
| F | Lên / xuống xe |
| C | Ngồi |
| V | Đi vệ sinh |
| I hoặc Tab | Túi đồ |
| Kéo chuột | Xoay camera |

## Chạy trên máy

Game là trang web tĩnh, chỉ cần một máy chủ web đơn giản (không mở trực tiếp file `index.html` được vì trình duyệt chặn tải tệp):

```sh
npx serve .
# hoặc
python3 -m http.server 8000
```

Rồi mở `http://localhost:8000`.

## Đăng lên GitHub Pages

Vào **Settings → Pages** của kho này, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, rồi bấm Save. Sau khoảng một phút game sẽ có địa chỉ dạng `https://<tên-tài-khoản>.github.io/xe-sinh-ton-3d/`.

## Sửa mã nguồn

Mã nguồn nằm trong `src/` (chia thành nhiều phần `p1.js` … `p7.js`). Sau khi sửa, đóng gói lại thành `game.js`:

```sh
npm install
npm run build
```

Cấu trúc:

- `index.html` — giao diện, nút bấm, menu
- `game.js` — bản đóng gói của mã nguồn (đã kèm three.js)
- `assets/*.txt` — mô hình 3D và hoạt ảnh (tệp glTF nhị phân mã hóa base64)
- `src/p1.js` — khởi tạo, đồ họa, tải tài nguyên
- `src/p2.js` — bản đồ, địa hình, va chạm
- `src/p3.js` — dựng thế giới (cây, đá, đường, nước, mây, mưa, cỏ)
- `src/p4.js` — trạm xăng, nhân vật, hoạt ảnh, chiếc xe
- `src/p4b.js` — hệ thống tạo hình nhân vật và phụ kiện
- `src/p5a.js` — dữ liệu: vật phẩm, công thức, nội thất, cửa hàng, nhiệm vụ
- `src/p5b.js` — trạng thái game, lưu/tải, âm thanh, hiệu ứng
- `src/p5c.js` — điều khiển, hành động, chiến đấu, hội thoại
- `src/p5d.js` — menu túi đồ, chế tạo, nhà xe, cửa hàng, cài đặt
- `src/p6.js` — thời tiết, vật lý xe, zombie, vòng lặp cập nhật, HUD
- `src/p7.js` — vẽ khung hình, camera, màn hình tạo nhân vật, khởi động

## Ghi công

- Mô hình 3D và hoạt ảnh: bộ **KayKit** của Kay Lousberg (kaylousberg.com), giấy phép CC0
- Đồ họa 3D: **three.js** (giấy phép MIT)
