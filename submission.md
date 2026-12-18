# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 03
- **Họ và tên:** Nguyễn Đình Sơn
- **Lớp:** HN-CNTT2
- **Link repository GitHub:** https://github.com/Mountain26/Hackathon_AI-DRIVEN_De03
- **Hệ điều hành:** Windows
- **Phiên bản Java, Node.js:** Microsoft OpenJDK 17.0.18, Node.js 22.18.0

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

- Quy ước trong AGENTS.md, kế hoạch trong PLAN.md.
- SPEC.md, mục Vắng mặt (4.3) mô tả quyết định phạt 50% và ca kiểm #14.
- Có sử dụng Codex để hỗ trợ viết mã, rà soát và chạy kiểm thử.

Chạy backend từ backend/ với Gradle Wrapper 8.10.2 (gradlew.bat test bootRun), MySQL 8.0.44 riêng đã nạp init.sql và SERVER_PORT=18083. BookingServiceTest có 21 ca, 0 lỗi, 0 thất bại, 0 bỏ qua. Kịch bản API kiểm tra 40 yêu cầu. Chạy một lần từ thư mục gốc theo thứ tự dưới đây. Script thay đổi dữ liệu, chỉ dùng với CSDL thử nghiệm. Mỗi dòng ghi phương thức, đường dẫn tương đối với /api/bookings, đầu vào, mã HTTP và các trường kết quả chọn lọc. Danh sách chỉ in id, lịch sử in phí từng lần.

    node verify.mjs http://127.0.0.1:18083

---

## 2. Bằng chứng chạy thật – mục 4.1 (Thứ tự danh sách, lọc theo loại lớp, check-in)

```text
GET /  => 200 [18,17,16,22,20,13,15,14,11,1,3,12,4,10,2,8,5,6,9,7,19,21]
GET ?category=YOGA  => 200 [18,13,1,12,8,9,21]
GET ?category=YOGA&status=BOOKED  => 200 [1,8,9,21]
GET ?category=RUN  => 400 "Invalid category filter"
POST /1/check-in {} => 200 {"id":1,"status":"CHECKED_IN","penalty":0,"refund":0}
POST /1/check-in {} => 409 "Only BOOKED sessions can be checked in"
POST /2/check-in {} => 409 "Check-in is only allowed on the session date"
POST /99999/check-in {} => 404 "Booking not found"
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Đổi lịch và lịch sử)

```text
POST /5/reschedule {"newDate":"2026-12-23","newStartTime":"10:00"} => 409 "The trainer already has a session at the new time"
POST /5/reschedule {"newDate":"2026-12-23","newStartTime":"10:30"} => 200 {"id":5,"status":"BOOKED","fee":22000,"history":[22000],"penalty":0,"refund":0}
POST /8/reschedule {"newDate":"2026-12-25","newStartTime":"07:00"} => 200 {"id":8,"status":"BOOKED","fee":19000,"history":[19000],"penalty":0,"refund":0}
POST /8/reschedule {"newDate":"2026-12-25","newStartTime":"12:00"} => 200 {"id":8,"status":"BOOKED","fee":37000,"history":[19000,37000],"penalty":0,"refund":0}
POST /8/reschedule {"newDate":"2026-12-25","newStartTime":"17:00"} => 409 "Maximum reschedule limit (2) reached"
GET /8  => 200 {"id":8,"status":"BOOKED","history":[19000,37000],"penalty":0,"refund":0}
POST /7/reschedule {"newDate":"2026-12-26","newStartTime":"18:00"} => 200 {"id":7,"status":"BOOKED","fee":53000,"history":[53000],"penalty":0,"refund":0}
POST /19/reschedule {"newDate":"2026-12-29","newStartTime":"16:30"} => 200 {"id":19,"status":"BOOKED","fee":50000,"history":[50000],"penalty":0,"refund":0}
POST /19/reschedule {"newDate":"2026-12-29","newStartTime":"17:00"} => 200 {"id":19,"status":"BOOKED","fee":75000,"history":[50000,75000],"penalty":0,"refund":0}
POST /2/reschedule {"newDate":"2026-12-32","newStartTime":"09:00"} => 400 "newDate is not a valid calendar date"
POST /2/reschedule {"newDate":"2026-12-25","newStartTime":"09:15"} => 400 "newStartTime must start on the hour or half hour"
POST /3/reschedule {"newDate":"2026-12-25","newStartTime":"09:00"} => 409 "Reschedule at least 1 day before the session"
POST /99999/reschedule {"newDate":"2026-12-25","newStartTime":"09:00"} => 404 "Booking not found"
```

---

## 4. Bằng chứng chạy thật – mục 4.3 (Huỷ buổi và báo cáo)

```text
POST /4/cancel {"cancelledBy":"MEMBER"} => 200 {"id":4,"status":"CANCELLED","penalty":66000,"refund":154000}
POST /3/cancel {"cancelledBy":"MEMBER"} => 200 {"id":3,"status":"CANCELLED","penalty":150000,"refund":150000}
POST /8/cancel {"cancelledBy":"MEMBER"} => 200 {"id":8,"status":"CANCELLED","penalty":0,"refund":185000}
POST /9/cancel {"cancelledBy":"GYM"} => 200 {"id":9,"status":"CANCELLED","penalty":0,"refund":195000}
POST /2/cancel {"cancelledBy":"OTHER"} => 400 "cancelledBy must be MEMBER or GYM"
POST /1/cancel {"cancelledBy":"GYM"} => 409 "Only BOOKED sessions can be cancelled"
POST /99999/cancel {"cancelledBy":"GYM"} => 404 "Booking not found"
POST /14/cancel {"cancelledBy":"MEMBER"} => 200 {"id":14,"status":"CANCELLED","penalty":125000,"refund":125000}
POST /14/cancel {"cancelledBy":"MEMBER"} => 409 "Only BOOKED sessions can be cancelled"
POST /3/check-in {} => 409 "Only BOOKED sessions can be checked in"
POST /4/reschedule {"newDate":"2026-12-25","newStartTime":"09:00"} => 409 "Only BOOKED sessions can be rescheduled"
GET /report?month=2026-11  => 200 [{"category":"YOGA","checkedIn":1,"cancelled":0,"revenue":150000},{"category":"BOXING","checkedIn":1,"cancelled":0,"revenue":220000},{"category":"FITNESS","checkedIn":0,"cancelled":1,"revenue":150000}]
GET /report?month=2026-12  => 200 [{"category":"YOGA","checkedIn":2,"cancelled":3,"revenue":471000},{"category":"BOXING","checkedIn":0,"cancelled":2,"revenue":191000},{"category":"FITNESS","checkedIn":3,"cancelled":3,"revenue":960000}]
GET /report?month=2027-01  => 200 [{"category":"YOGA","checkedIn":0,"cancelled":0,"revenue":0},{"category":"BOXING","checkedIn":0,"cancelled":0,"revenue":0},{"category":"FITNESS","checkedIn":0,"cancelled":0,"revenue":0}]
POST /2/cancel {} => 400 "cancelledBy must be MEMBER or GYM"
GET /report?month=2026-13  => 400 "month must be YYYY-MM"
GET /report  => 400 "month must be YYYY-MM"
POST / {"trainerId":4,"memberName":"Test","sessionDate":"2026-12-23","startTime":"09:00"} => 201 {"id":23,"status":"BOOKED","penalty":0,"refund":0}
POST / {"trainerId":4,"memberName":"Test","sessionDate":"2026-12-23","startTime":"09:00"} => 409 "The trainer already has a session at this time"
```

---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | checkInBooking gộp booking == null với sai trạng thái | #99999 chưa tồn tại trả 409 | Dùng findBooking trả 404 trước khi kiểm trạng thái |
| 2 | findByTrainerIdAndSessionDate xét cả CANCELLED | Đổi #7 sang 26/12 lúc 18:00 bị #6 đã huỷ chặn | Lọc BOOKED và CHECKED_IN, bỏ chính buổi đang đổi |
| 3 | Math.round(price * percent / 100 / 1000) chia nguyên trước khi làm tròn | #8 đổi sang 07:00 mất phần lẻ 18,5 nghìn nên thu 18.000 thay vì 19.000 | Nhân bằng long, cộng 50.000 trước khi chia 100.000 rồi nhân 1.000 |

---

## 6. Git, phạm vi sửa và build (mục 4.5)

Trên Chrome tại localhost:5173 sau khi chạy script, mở Chi tiết #21, đổi từ 12:00 sang 07:00 cùng ngày 30/12/2026. Tải lại trang vẫn thấy 1/2 lần, phí 19.000 VND. Chọn Phòng tập huỷ, kết quả phạt 0 VND, hoàn 204.000 VND.

Trạng thái Git tại commit kiểm thử ab38888, trước khi bổ sung kết quả vào phiếu. Các thay đổi nằm trong tài liệu, kiểm thử, API và màn hình FitSlot. Không sửa init.sql hay sample-agent.diff. Hibernate tạo bảng reschedule_logs khi khởi động.

```text
git log --oneline
git diff --stat 8d54eab HEAD
git status
ab38888 Kiểm tra biên đổi lịch, phí huỷ và báo cáo tháng
e73bb35 Điền họ tên và lớp vào phiếu nộp
5ddaaf7 Record API and browser results in submission
1761c7f Implement cancellations, monthly reports and booking controls
dc0556b third
1588aeb second
8d54eab first commit
 AGENTS.md                                          |   6 +
 PLAN.md                                            |   6 +
 README.md                                          |  38 +++++
 SPEC.md                                            |  16 ++
 .../com/fitslot/controller/BookingController.java  |  39 ++++-
 .../com/fitslot/dto/RescheduleBookingRequest.java  |  12 ++
 .../main/java/com/fitslot/model/RescheduleLog.java |  61 ++++++++
 .../com/fitslot/repository/BookingRepository.java  |   4 +-
 .../repository/RescheduleLogRepository.java        |   9 ++
 .../java/com/fitslot/service/BookingService.java   | 169 ++++++++++++++++++++-
 .../com/fitslot/service/BookingServiceTest.java    |  99 ++++++++++++
 fitslot-booking/frontend/index.html                |   1 +
 fitslot-booking/frontend/src/App.jsx               | 125 ++++++++++++++-
 fitslot-booking/frontend/src/api/bookingsApi.js    |  12 +-
 fitslot-booking/frontend/src/styles.css            |  14 ++
 submission.md                                      | 131 +++++++++++-----
 verify.mjs                                         |  89 +++++++++++
 17 files changed, 785 insertions(+), 46 deletions(-)
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean

npm run build
> fitslot-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 32 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.45 kB │ gzip:  0.30 kB
dist/assets/index-JP18NZY0.css    1.41 kB │ gzip:  0.65 kB
dist/assets/index-I7eQIeAM.js   150.48 kB │ gzip: 48.66 kB
✓ built in 528ms
```
