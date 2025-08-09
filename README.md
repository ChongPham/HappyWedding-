# Thiệp Cưới Online (HTML/CSS/JS + GitHub Pages)

Trang web tĩnh 3 phần (lướt dọc):
- Lời mời và tên hai vợ chồng (có chỗ cắm ảnh cưới, nhạc nền)
- Thơ trượt từ hai bên khi người xem cuộn trang
- Form xin lời chúc, lưu vào Google Sheets qua Apps Script, kèm ảnh QR góc dưới

## Tùy biến nhanh
1) Mở `index.html` và chỉnh:
   - `YOUR_WEDDING_PHOTO_URL.jpg`: link ảnh cưới
   - `YOUR_MUSIC_URL.mp3`: link nhạc nền (MP3)
   - `YOUR_QR_IMAGE_URL.png`: ảnh mã QR
   - Tên cô dâu/chú rể, câu chữ lời mời
2) Mở `assets/js/main.js` và cập nhật `CONFIG`:
   ```js
   const CONFIG = {
     appsScriptEndpoint: 'https://script.google.com/macros/s/xxx/exec',
     sheetViewUrl: 'https://docs.google.com/spreadsheets/d/xxx/edit'
   };
   ```
   - `appsScriptEndpoint`: URL Web App của Google Apps Script
   - `sheetViewUrl`: Link xem Google Sheet (tùy chọn)

## Lưu lời chúc vào Google Sheets
1) Tạo Google Sheet trống với các cột: `timestamp`, `guestName`, `message`, `userAgent`.
2) Tạo Apps Script (Extensions → Apps Script) với mã sau:
   ```javascript
   const SHEET_NAME = 'Sheet1';
   function doPost(e) {
     try {
       const body = JSON.parse(e.postData.contents);
       const { timestamp, guestName, message, userAgent } = body;
       const ss = SpreadsheetApp.getActive();
       const sh = ss.getSheetByName(SHEET_NAME);
       sh.appendRow([timestamp, guestName, message, userAgent]);
       return ContentService
         .createTextOutput(JSON.stringify({ success: true }))
         .setMimeType(ContentService.MimeType.JSON);
     } catch (err) {
       return ContentService
         .createTextOutput(JSON.stringify({ success: false, error: String(err) }))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }
   ```
3) Deploy → New deployment → Type: Web app
   - Execute as: Me
   - Who has access: Anyone (hoặc Anyone with the link)
   - Copy `Web app URL` dán vào `appsScriptEndpoint` trong `assets/js/main.js`.

Gợi ý xuất CSV: trên Google Sheets, File → Download → Comma Separated Values (CSV).

## Chạy cục bộ
Mở `index.html` trực tiếp hoặc dùng server tĩnh:
```
# Node
npx serve .
# Python
python -m http.server 8080
```

## Deploy GitHub Pages (tự động)
1) Tạo repo GitHub và đẩy mã nguồn.
2) Bật Pages:
   - Settings → Pages → Build and deployment → Source: GitHub Actions
3) Workflow đã kèm sẵn `.github/workflows/deploy.yml`. Mỗi lần push `main` sẽ build và phát hành.

## Cấu trúc
- `index.html`: nội dung chính (3 phần)
- `assets/css/style.css`: giao diện và hiệu ứng
- `assets/js/main.js`: âm nhạc + gửi form tới Apps Script
- `.github/workflows/deploy.yml`: tự động deploy Pages

## Bảo mật / chống spam
- Apps Script ở chế độ public có thể nhận spam. Có thể thêm:
  - Google reCAPTCHA v3/v2
  - Giới hạn tần suất theo IP (nếu dùng Backend khác)
  - Validate độ dài trường input trong Apps Script

## Giấy phép
MIT
