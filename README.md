# Nhuyi Hotel - Website Đặt Phòng Khách Sạn Online

## 1. Giới thiệu dự án

Nhuyi Hotel là website đặt phòng khách sạn online được xây dựng nhằm hỗ trợ khách hàng tra cứu thông tin phòng, xem chi tiết phòng, đặt phòng trực tuyến và theo dõi lịch sử đặt phòng. Hệ thống đồng thời cung cấp trang quản trị dành cho Admin để quản lý phòng, loại phòng, đặt phòng, banner, liên hệ và bài viết cẩm nang.

Dự án được xây dựng theo mô hình Client - Server, trong đó Frontend sử dụng ReactJS để xây dựng giao diện người dùng, Backend sử dụng Spring Boot để xử lý nghiệp vụ và cung cấp RESTful API, dữ liệu được lưu trữ trong MySQL.

## 2. Công nghệ sử dụng

### Backend

- Java Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA
- MySQL
- Maven
- Java Mail Sender
- VNPay Sandbox
- Multipart File Upload

### Frontend

- ReactJS
- React Router DOM
- Axios
- React Icons
- React Toastify
- CKEditor
- CSS thuần

### Công cụ hỗ trợ

- Visual Studio Code
- Postman
- DBeaver
- Git / GitHub
- MySQL Server

## 3. Chức năng phía khách hàng

### Trang chủ

Trang chủ hiển thị các thông tin chính của website, bao gồm:

- Banner động lấy dữ liệu từ Backend.
- Thanh tìm kiếm phòng theo ngày nhận phòng, ngày trả phòng, số khách và loại phòng.
- Khu vực tiện ích nổi bật của khách sạn.
- Danh mục loại phòng dạng khối tròn có hình ảnh đại diện.
- Khu vực hiển thị phòng mới nhất.
- Khu vực hiển thị phòng được đặt nhiều nhất.
- Nút điều hướng đến danh sách phòng.

### Trang danh sách phòng

Khách hàng có thể xem danh sách phòng đang khả dụng trên hệ thống. Trang danh sách phòng hỗ trợ:

- Hiển thị danh sách phòng.
- Lọc phòng theo loại phòng.
- Tìm kiếm phòng theo điều kiện đặt phòng.
- Phân trang danh sách phòng.
- Xem thông tin cơ bản của phòng gồm ảnh, loại phòng, số phòng, sức chứa, số giường và giá phòng.

### Trang chi tiết phòng

Khách hàng có thể xem thông tin chi tiết của từng phòng, bao gồm:

- Hình ảnh phòng.
- Số phòng.
- Loại phòng.
- Mô tả phòng.
- Giá phòng.
- Sức chứa.
- Trạng thái phòng.
- Nút đặt phòng.

### Đăng ký và đăng nhập

Hệ thống hỗ trợ khách hàng:

- Đăng ký tài khoản mới.
- Đăng nhập bằng email và mật khẩu.
- Lưu token đăng nhập bằng JWT.
- Phân quyền giữa khách hàng và Admin.
- Chặn Admin truy cập các trang dành cho khách hàng.

### Quên mật khẩu

Khách hàng có thể sử dụng chức năng quên mật khẩu:

- Nhập email khôi phục.
- Hệ thống gửi liên kết đặt lại mật khẩu qua email.
- Người dùng nhập mật khẩu mới.
- Hệ thống cập nhật mật khẩu mới sau khi xác thực token.

### Đặt phòng

Khách hàng sau khi đăng nhập có thể đặt phòng:

- Chọn ngày nhận phòng.
- Chọn ngày trả phòng.
- Nhập số lượng khách.
- Chọn phương thức thanh toán.
- Hệ thống kiểm tra phòng còn trống hay không.
- Hệ thống kiểm tra số khách không vượt quá sức chứa.
- Hệ thống tính tổng tiền theo số đêm.
- Tạo đơn đặt phòng.
- Gửi email xác nhận đặt phòng.

### Lịch sử đặt phòng

Khách hàng có thể xem lại các đơn đặt phòng đã tạo, bao gồm:

- Thông tin phòng.
- Ngày nhận phòng.
- Ngày trả phòng.
- Tổng tiền.
- Trạng thái đặt phòng.
- Trạng thái thanh toán.
- Hủy đặt phòng nếu đơn chưa hoàn thành.

### Thanh toán VNPay

Hệ thống tích hợp thanh toán online qua VNPay Sandbox:

- Tạo URL thanh toán VNPay.
- Chuyển người dùng sang cổng thanh toán.
- Nhận kết quả thanh toán.
- Hiển thị trang kết quả thanh toán.
- Cập nhật trạng thái thanh toán nếu giao dịch thành công.

### Liên hệ và thông báo

Khách hàng có thể gửi liên hệ cho Admin thông qua trang liên hệ. Sau khi Admin phản hồi, khách hàng có thể xem phản hồi tại mục thông báo.

Chức năng bao gồm:

- Gửi nội dung liên hệ.
- Xem danh sách phản hồi.
- Hiển thị số lượng thông báo chưa đọc.
- Đánh dấu thông báo là đã đọc.

### Trang Cẩm Nang Villa

Trang Cẩm Nang Villa hiển thị các bài viết do Admin tạo, bao gồm:

- Danh sách bài viết.
- Ảnh đại diện bài viết.
- Tiêu đề bài viết.
- Mô tả ngắn.
- Ngày đăng.
- Bài viết nổi bật.
- Danh mục cẩm nang.
- Phân trang bài viết.
- Xem chi tiết bài viết theo slug.

### Trang chi tiết bài viết

Khách hàng có thể xem chi tiết từng bài viết, bao gồm:

- Ảnh đại diện.
- Tiêu đề.
- Ngày đăng.
- Mô tả ngắn.
- Nội dung chi tiết được tạo từ CKEditor.

## 4. Chức năng phía Admin

### Đăng nhập Admin

Admin đăng nhập vào hệ thống quản trị bằng tài khoản có quyền ADMIN. Các trang quản trị được bảo vệ bằng JWT và phân quyền.

### Dashboard

Trang Dashboard hiển thị thông tin tổng quan của hệ thống, giúp Admin theo dõi dữ liệu quản lý.

### Quản lý phòng

Admin có thể quản lý danh sách phòng:

- Xem danh sách phòng.
- Thêm phòng mới.
- Cập nhật thông tin phòng.
- Xóa phòng.
- Upload ảnh phòng.
- Cập nhật trạng thái phòng.
- Phân trang danh sách phòng.

Thông tin phòng gồm:

- Số phòng.
- Loại phòng.
- Mô tả.
- Giá phòng.
- Sức chứa.
- Số giường.
- Trạng thái.
- Ảnh phòng.

### Quản lý loại phòng

Admin có thể quản lý loại phòng:

- Xem danh sách loại phòng.
- Thêm loại phòng.
- Sửa loại phòng.
- Xóa loại phòng.
- Bật/tắt trạng thái loại phòng.

### Quản lý đặt phòng

Admin có thể xem và xử lý các đơn đặt phòng:

- Xem danh sách đặt phòng.
- Xem thông tin khách hàng.
- Xem thông tin phòng.
- Cập nhật trạng thái đặt phòng.
- Cập nhật trạng thái thanh toán.
- Hủy đặt phòng.
- Gửi email thông báo khi đơn bị hủy.

### Quản lý liên hệ

Admin có thể quản lý các liên hệ khách hàng gửi về:

- Xem danh sách liên hệ.
- Xem chi tiết nội dung liên hệ.
- Phản hồi liên hệ.
- Cập nhật trạng thái liên hệ.
- Gửi phản hồi về phía khách hàng.

### Quản lý banner

Admin có thể quản lý banner hiển thị tại trang chủ:

- Xem danh sách banner.
- Thêm banner.
- Sửa banner.
- Xóa banner.
- Upload ảnh banner.
- Bật/tắt trạng thái banner.
- Sắp xếp thứ tự hiển thị banner.

### Quản lý bài viết

Admin có thể quản lý các bài viết hiển thị tại trang Cẩm Nang Villa:

- Xem danh sách bài viết.
- Thêm bài viết mới.
- Cập nhật bài viết.
- Xóa bài viết.
- Upload ảnh đại diện bài viết.
- Bật/tắt trạng thái hiển thị.
- Soạn thảo nội dung chi tiết bằng CKEditor.

Các trang quản lý bài viết:

/admin/posts
/admin/posts/create
/admin/posts/edit/:id
