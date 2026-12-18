# FitSlot
- Chạy backend bằng Gradle Wrapper với JDK 17 từ backend/. Dùng getToday() cho mọi quyết định ngày, không dùng đồng hồ máy.
- Controller nhận dữ liệu, service kiểm tra nghiệp vụ, repository đọc ghi MySQL. Cập nhật lịch và ghi lịch sử trong cùng giao dịch.
- Dùng tên tiếng Anh. Tính tiền bằng số nguyên ở backend, React chỉ định dạng VND. Lỗi JSON có trường error.
- Giữ nguyên init.sql và sample-agent.diff. Chỉ chạy init.sql trên CSDL thử nghiệm riêng vì lệnh đầu xoá cả schema.
- Kiểm tra git diff --cached --stat trước commit. Loại .env, PDF, build, .gradle, dist và node_modules. Chạy npm run build sau sửa giao diện.
