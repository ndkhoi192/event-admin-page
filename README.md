# Admin Page (React + Vite)

Trang quản trị cho hệ thống bán vé sự kiện.

## 1) Cấu hình biến môi trường

Project dùng biến môi trường Vite:

- `VITE_API_URL`: base URL backend API, ví dụ `http://localhost:3000/api`

Các bước:

1. Tạo file `.env` từ file mẫu `.env.example`.
2. Sửa giá trị `VITE_API_URL` đúng backend của bạn.

Ví dụ `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Lưu ý:

- File `.env` đã được ignore trong git.
- Chỉ commit `.env.example`, không commit giá trị bí mật thật.

## 2) Chạy project local

```bash
npm install
npm run dev
```

## 3) Đưa project lên GitHub

Hiện thư mục này chưa được khởi tạo git. Làm lần lượt:

1. Tạo repo mới trên GitHub (không cần add README khi tạo).
2. Chạy các lệnh sau trong thư mục `admin-page`:

```bash
git init
git add .
git commit -m "chore: init admin-page and env config"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Nếu bạn dùng SSH thì thay URL remote bằng dạng `git@github.com:<your-username>/<your-repo>.git`.
