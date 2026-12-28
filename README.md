# Phiên dịch Việt ↔ Trung (Phương án 2: Hybrid PWA + Edge-TTS MP3)

Bộ mã nguồn hoàn chỉnh để deploy trực tiếp lên **Netlify**, xử lý dứt điểm lỗi điện thoại (iOS/Android) không đọc to sau khi dịch trực tiếp bằng cách phát luồng **MP3 Neural (Edge-TTS)** qua thẻ `<audio>`.

## Cấu trúc thư mục
- `index.html` — Giao diện PWA tối ưu Mobile (`100dvh`, `safe-area`, Wake Lock, Google GTX nhanh + Cache + fallback loa trình duyệt).
- `manifest.json` & `sw.js` — Cho phép cài app lên màn hình chính điện thoại/PC.
- `netlify.toml` — Cấu hình chuyển hướng `/api/*` → `/.netlify/functions/*`.
- `package.json` — Khai báo gói `msedge-tts` (miễn phí, không cần API key).
- `netlify/functions/health.mjs` — Kiểm tra trạng thái server khi mở trang.
- `netlify/functions/tts.mjs` — Tạo file MP3 giọng tự nhiên (`vi-VN-HoaiMyNeural`, `zh-CN-XiaoxiaoNeural`, `zh-TW-HsiaoChenNeural`).
- `netlify/functions/translate.mjs` — *(Tùy chọn)* Dịch AI ngữ cảnh qua Gemini nếu bạn thêm biến môi trường `GEMINI_API_KEY`.

## Cách deploy lên Netlify (3 bước)
1. Giải nén file ZIP và đẩy toàn bộ thư mục lên một repository **GitHub** (hoặc dùng `netlify deploy --prod` bằng Netlify CLI).
2. Vào **Netlify → Add new site → Import from Git**, chọn repository vừa tạo (Build command để trống, Publish directory là `.`, Functions directory là `netlify/functions` — `netlify.toml` sẽ tự nhận).
3. *(Tùy chọn)* Nếu muốn bật dịch AI theo ngữ cảnh pháp lý/công việc: vào **Site configuration → Environment variables**, thêm `GEMINI_API_KEY`, rồi chọn công cụ dịch **Server AI** trong app.

## Cài thành app trên điện thoại
- **iPhone (Safari):** mở link → bấm nút **Chia sẻ** → **Thêm vào Màn hình chính**.
- **Android (Chrome):** mở link → bấm menu **⋮** → **Cài đặt ứng dụng / Thêm vào màn hình chính**.
