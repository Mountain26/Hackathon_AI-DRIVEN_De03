# FitSlot – Đề 03

Ứng dụng quản lý lịch tập cá nhân cho lễ tân. Xem [phiếu nộp](submission.md), [đặc tả](SPEC.md), [quy ước](AGENTS.md) và [kế hoạch](PLAN.md).

## Chạy trên Windows

Cần JDK 17, MySQL 8 và Node.js 18 trở lên. Mở PowerShell tại thư mục gốc của repo. Nếu đường dẫn có dấu khiến Java báo thiếu GradleWrapperMain, dùng thư mục ngắn không dấu.

1. Nếu chưa có `fitslot-booking/.env`, sao chép từ `.env.example` trong cùng thư mục. Điền thông tin MySQL cục bộ, giữ `FITSLOT_TODAY=2026-12-22`.
2. Dừng backend trước khi nạp dữ liệu. **init.sql xoá toàn bộ fitslot_db**, chỉ chạy trên máy chủ MySQL thử nghiệm. Mở `fitslot-booking/database/init.sql` bằng MySQL Workbench và chạy trên kết nối thử nghiệm đã chọn trong .env.
3. Mở terminal thứ nhất để chạy backend. Hibernate tạo thêm bảng lịch sử khi khởi động.

```powershell
Set-Location fitslot-booking/backend
.\gradlew.bat test
.\gradlew.bat bootRun
```

4. Mở terminal thứ hai từ gốc repo để chạy React.

```powershell
Set-Location fitslot-booking/frontend
npm.cmd ci
npm.cmd run build
npm.cmd run dev
```

5. Vào http://localhost:5173. Từ bảng lịch, chọn **Chi tiết** để check-in, đổi lịch, xem lịch sử hoặc huỷ. Với buổi đã qua vẫn đang đặt, chọn **Ghi nhận vắng** sau khi xác minh.

## Tái hiện kết quả API

Chạy lệnh sau từ gốc repo trên bộ dữ liệu mẫu vừa nạp, trước khi thao tác trên giao diện. Kịch bản thay đổi dữ liệu và dừng ở kết quả đầu tiên sai kỳ vọng. Nếu dùng cổng backend khác, thay 8080 trong lệnh.

```powershell
node verify.mjs http://localhost:8080
```

Các kiểm thử Java chạy độc lập với MySQL. Kịch bản API dùng id trong init.sql để đối chiếu kết quả. Ứng dụng lấy dữ liệu từ MySQL.
