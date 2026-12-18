# Quy tắc đặt buổi
GET /api/bookings lọc đồng thời status và category (YOGA, BOXING, FITNESS), tăng dần theo ngày, giờ, id. POST /api/bookings/{id}/check-in chỉ nhận BOOKED đúng TODAY. Mọi thao tác thay đổi cần BOOKED. Trả 404 nếu thiếu buổi, 409 khi xung đột, 400 khi sai dữ liệu.

## Đổi lịch
POST /api/bookings/{id}/reschedule nhận newDate (YYYY-MM-DD) và newStartTime (HH:mm). Ngày cũ và mới sau TODAY, tối đa ngày cũ + 7, phải thay đổi ít nhất một trường. Giữ giá và HLV. Tối đa hai lần. Bắt đầu từ 06:00, phút 00 hoặc 30, kết thúc chậm nhất 22:00. Loại chính buổi đang đổi và buổi đã huỷ khi xét trùng. Cho phép nối tiếp.
Phí mỗi lần theo giờ mới trước 12h, từ 12h đến trước 17h, từ 17h lần lượt 10%, 20%, 30%. Mọi phí làm tròn nghìn, 500 làm tròn lên. Cộng phí và số lần, lưu hai mốc lịch, phí và TODAY. GET theo id trả lịch sử theo thứ tự ghi.

## Huỷ
POST /api/bookings/{id}/cancel nhận cancelledBy. MEMBER báo trước ít nhất 3 ngày miễn phí, 1–2 ngày phạt 30%, cùng ngày 50%. Hoàn giá trừ phạt. GYM không phạt, hoàn cả giá và phí đổi. Lưu CANCELLED, bên huỷ, TODAY, phí và hoàn.

## Vắng mặt (4.3)
Buổi BOOKED đã qua mà chưa check-in xử lý thế nào? Lễ tân xác minh rồi bấm Ghi nhận vắng (huỷ MEMBER). Áp dụng 50% như huỷ cùng ngày vì HLV đã giữ chỗ, không hoàn phí đổi. Không tự động huỷ để tránh xử lý nhầm khi nhập liệu muộn. #14 giá 250.000 chuyển CANCELLED, phạt 125.000, hoàn 125.000. Ghi lần nữa trả 409.

## Báo cáo
GET /api/bookings/report?month=YYYY-MM theo tháng tập. Thiếu hoặc sai trả 400. Đủ ba loại kể cả khi bằng 0. Đếm riêng CHECKED_IN và CANCELLED, chỉ cộng giá + phí đổi − hoàn của hai nhóm này.
Không xử lý thanh toán thực, phân quyền hoặc dựng lại lịch sử cũ từ số tổng.
