<p align="center"><img src="assets/unimatch-logo.png" alt="Logo UniMatch" width="260"></p>

# UniMatch — Tìm phòng trọ và bạn ở ghép cho sinh viên

UniMatch là ứng dụng web hỗ trợ sinh viên, người thuê và chủ trọ tìm phòng, tìm người ở ghép và trao đổi thông tin. Dự án gồm frontend HTML/CSS/JavaScript và backend Node.js kết nối MongoDB. Trợ lý Gemini hỗ trợ người dùng tìm phòng qua hội thoại.

**Trạng thái:** sản phẩm đang thử nghiệm. Thông tin phòng và hồ sơ do người dùng cung cấp, chưa được xác minh. UniMatch không tự xác minh danh tính, đối soát chuyển khoản hoặc tạo hợp đồng có hiệu lực; việc xác nhận quan tâm trong chat không phải xác nhận giữ phòng.

Giao diện triển khai: [UniMatch](https://website-uni-match.vercel.app/). Các tính năng động phụ thuộc backend và các dịch vụ được cấu hình, nên khả năng sử dụng thực tế tùy môi trường triển khai.

## Tính năng

- **Tài khoản và hồ sơ:** đăng ký vai trò sinh viên/người thuê, chủ trọ hoặc cả hai; đăng nhập, quản lý hồ sơ và yêu cầu xóa tài khoản. Email `.edu.vn` và CCCD demo chỉ được kiểm tra định dạng, không xác nhận danh tính hay tình trạng sinh viên. Khôi phục mật khẩu qua email chỉ hoạt động khi được bật và cấu hình SMTP.
- **Tìm phòng và người ở ghép:** xem danh sách, tìm kiếm, xem chi tiết và đánh giá phòng; lưu phòng yêu thích; đăng và quản lý tin theo vai trò. Bài trắc nghiệm lối sống dùng cách ghép heuristic, không phải AI xác minh mức độ tương thích.
- **Nhắn tin:** trao đổi giữa các thành viên qua Socket.IO, gửi ảnh và theo dõi thông báo. Lịch sử hội thoại cũng được lưu trên trình duyệt. Không gửi thông tin nhạy cảm qua chat.
- **Trợ lý tìm phòng Gemini:** trò chuyện để ghi nhận và cập nhật nhu cầu, tìm phòng trong dữ liệu hiện có theo ngân sách và khu vực, hiển thị thẻ phòng, hỗ trợ so sánh, hỏi về chi phí và soạn bản nháp nhắn chủ phòng. Có thể hỏi tiếp về các phòng vừa gợi ý.
- **Lịch xem phòng:** người thuê gửi yêu cầu, chủ trọ phản hồi hoặc đề xuất thời gian khác; hai bên theo dõi trong trang Thuê & hóa đơn.
- **Thuê và hóa đơn:** chủ trọ mời người thuê, lập hóa đơn và theo dõi việc người thuê báo đã chuyển tiền; chủ trọ tự kiểm tra và xác nhận. QR hỗ trợ chuyển khoản trực tiếp, không phải cổng thanh toán hay đối soát tự động.
- **Báo cáo và kiểm duyệt:** người dùng có thể gửi báo cáo; tài khoản có quyền kiểm duyệt xử lý báo cáo theo cấu hình backend.

### Giới hạn của trợ lý AI

Trợ lý gửi một phần lịch sử hội thoại và nhu cầu đã ghi nhận để xử lý lượt mới. Tìm kiếm hiện lọc giá và địa chỉ; các yêu cầu khác, như thú cưng hay sự yên tĩnh, phụ thuộc vào thông tin trong tin đăng và chưa được tự động xác minh. Không có dữ liệu khoảng cách hay các khoản phí đầy đủ cho mọi phòng. Người dùng cần kiểm tra lại giá, tình trạng phòng và điều kiện thuê với người đăng.

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Frontend | HTML, CSS, JavaScript, Bootstrap 5 |
| Backend | Node.js, Express, Socket.IO |
| Dữ liệu | MongoDB, Mongoose |
| Tích hợp | Gemini API, Cloudinary, SMTP tùy chọn, VietQR |
| Kiểm thử backend | Node.js test runner (`node --test`) |

Backend dùng cookie phiên, JWT và CSRF token cho các yêu cầu phù hợp. Gemini API key chỉ cấu hình ở backend, không đưa vào mã frontend.
