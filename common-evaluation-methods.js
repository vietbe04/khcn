// Starter methods for KHCN 5G base-station technical acceptance.
window.KHCN_EVALUATION_METHODS = [
  { code: 'PP_DOI_CHIEU', name: 'Đối chiếu hồ sơ kỹ thuật', description: 'Đối chiếu datasheet, cấu hình khai báo và tài liệu chứng minh với yêu cầu dự án; ghi nhận rõ mục và trang đối chiếu.', active: true },
  { code: 'PP_DO_KIEM_RF', name: 'Đo kiểm RF có dây', description: 'Đo các chỉ tiêu phát/thu tại cổng RF theo cấu hình và điều kiện thử của 3GPP TS 38.104; tham chiếu phương pháp thử 3GPP TS 38.141-1.', active: true },
  { code: 'PP_DO_KIEM_OTA', name: 'Đo kiểm RF OTA', description: 'Đo kiểm đặc tính vô tuyến qua giao diện anten theo loại trạm gốc áp dụng; tham chiếu 3GPP TS 38.104 và phương pháp thử 3GPP TS 38.141-2.', active: true },
  { code: 'PP_KIEM_THU_LAB', name: 'Kiểm thử chức năng trong phòng lab', description: 'Kết nối trạm gốc với bộ mô phỏng UE và mạng lõi; chạy kịch bản đăng ký, thiết lập phiên, chuyển trạng thái SA/NSA và ghi log kết quả.', active: true },
  { code: 'PP_THROUGHPUT', name: 'Đo thông lượng tải dữ liệu', description: 'Dùng thiết bị tạo tải/UE mô phỏng, đo thông lượng đường lên và đường xuống trong cấu hình băng thông, MIMO và số UE đã thống nhất.', active: true },
  { code: 'PP_LATENCY', name: 'Đo độ trễ mặt phẳng người dùng', description: 'Đo RTT hoặc độ trễ một chiều bằng bộ tạo tải/UE mô phỏng; ghi rõ điểm đo, tải mạng, số mẫu và thống kê min/median/p95.', active: true },
  { code: 'PP_KIEM_TRA_NHIET', name: 'Kiểm tra vận hành theo nhiệt độ', description: 'Vận hành thiết bị trong buồng nhiệt ở các mức nhiệt độ do hồ sơ dự án quy định; ghi nhận cảnh báo, khởi động lại và suy giảm dịch vụ.', active: true }
];
