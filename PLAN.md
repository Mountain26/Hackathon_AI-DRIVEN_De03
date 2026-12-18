# Các bước kiểm tra
1. Soát sample-agent.diff trước khi tích hợp. Đối chiếu id không tồn tại, buổi đã huỷ và phép chia nguyên.
2. Sửa danh sách, lọc và check-in. Kiểm tra #18 đứng đầu, YOGA + BOOKED, loại sai, #1 hai lần, #2 và id không có.
3. Đổi lịch và đọc lại lịch sử. Thử #5 lúc 10:00 và 10:30 ngày 23/12, #8 lúc 07:00, các mốc 12:00, 16:30, 17:00, giới hạn hai lần và ngày sai.
4. Huỷ theo từng bên, kiểm tra vắng #14, hoàn #9, đối chiếu tháng 11 và tháng sai. Kiểm tra lại đặt mới và trùng giờ.
5. Build React, ghi kết quả API từ MySQL mẫu, rà git log, diff và status.
