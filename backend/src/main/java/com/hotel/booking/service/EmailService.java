package com.hotel.booking.service;

import com.hotel.booking.entity.Booking;
import com.hotel.booking.entity.Room;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    private final DateTimeFormatter dateFormatter =
            DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final DateTimeFormatter dateTimeFormatter =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    private final NumberFormat currencyFormatter =
            NumberFormat.getCurrencyInstance(new Locale("vi", "VN"));

    public void sendResetPasswordEmail(String toEmail, String resetLink) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(toEmail);
        message.setSubject("Đặt lại mật khẩu - Như Ý Luxury Hotel");

        message.setText(
                "Xin chào,\n\n"
                        + "Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản Như Ý Luxury Hotel.\n\n"
                        + "Vui lòng bấm vào link bên dưới để đặt lại mật khẩu:\n"
                        + resetLink + "\n\n"
                        + "Link này chỉ có hiệu lực trong 15 phút.\n\n"
                        + "Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.\n\n"
                        + "Trân trọng,\n"
                        + "Như Ý Luxury Hotel"
        );

        mailSender.send(message);
    }

    public void sendBookingSuccessEmail(Booking booking) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(booking.getUser().getEmail());
        message.setSubject("Xác nhận đặt phòng - Như Ý Luxury Hotel");

        message.setText(buildBookingSuccessContent(booking));

        mailSender.send(message);
    }

    public void sendBookingCancelEmail(Booking booking) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(booking.getUser().getEmail());
        message.setSubject("Thông báo hủy đặt phòng - Như Ý Luxury Hotel");

        message.setText(buildBookingCancelContent(booking));

        mailSender.send(message);
    }

    private String buildBookingSuccessContent(Booking booking) {
        return "Xin chào " + getCustomerName(booking) + ",\n\n"
                + "Bạn đã đặt phòng thành công tại Như Ý Luxury Hotel.\n\n"
                + "THÔNG TIN ĐẶT PHÒNG\n"
                + "--------------------------------\n"
                + "Mã đặt phòng: #" + booking.getId() + "\n"
                + "Khách hàng: " + getCustomerName(booking) + "\n"
                + "Email: " + booking.getUser().getEmail() + "\n"
                + "Số điện thoại: " + getCustomerPhone(booking) + "\n"
                + "Phòng: Phòng " + getRoomNumber(booking) + "\n"
                + "Loại phòng: " + getRoomTypeName(booking) + "\n"
                + "Ngày nhận phòng: " + booking.getCheckInDate().format(dateFormatter) + "\n"
                + "Ngày trả phòng: " + booking.getCheckOutDate().format(dateFormatter) + "\n"
                + "Số khách: " + booking.getNumGuests() + " người\n"
                + "Tổng tiền: " + formatMoney(booking) + "\n"
                + "Trạng thái: " + getBookingStatusText(booking) + "\n"
                + "Thời gian gửi email: " + LocalDateTime.now().format(dateTimeFormatter) + "\n\n"
                + "Vui lòng thanh toán khi nhận phòng nếu bạn chọn hình thức thanh toán tiền mặt.\n\n"
                + "Cảm ơn bạn đã tin tưởng và sử dụng dịch vụ của chúng tôi.\n\n"
                + "Trân trọng,\n"
                + "Như Ý Luxury Hotel";
    }

    private String buildBookingCancelContent(Booking booking) {
        return "Xin chào " + getCustomerName(booking) + ",\n\n"
                + "Đơn đặt phòng của bạn đã được hủy thành công.\n\n"
                + "THÔNG TIN ĐƠN ĐÃ HỦY\n"
                + "--------------------------------\n"
                + "Mã đặt phòng: #" + booking.getId() + "\n"
                + "Khách hàng: " + getCustomerName(booking) + "\n"
                + "Email: " + booking.getUser().getEmail() + "\n"
                + "Số điện thoại: " + getCustomerPhone(booking) + "\n"
                + "Phòng: Phòng " + getRoomNumber(booking) + "\n"
                + "Loại phòng: " + getRoomTypeName(booking) + "\n"
                + "Ngày nhận phòng: " + booking.getCheckInDate().format(dateFormatter) + "\n"
                + "Ngày trả phòng: " + booking.getCheckOutDate().format(dateFormatter) + "\n"
                + "Số khách: " + booking.getNumGuests() + " người\n"
                + "Tổng tiền: " + formatMoney(booking) + "\n"
                + "Trạng thái: Đã hủy\n"
                + "Thời gian gửi email: " + LocalDateTime.now().format(dateTimeFormatter) + "\n\n"
                + "Nếu đây là nhầm lẫn, vui lòng liên hệ khách sạn để được hỗ trợ.\n\n"
                + "Trân trọng,\n"
                + "Như Ý Luxury Hotel";
    }

    private String getCustomerName(Booking booking) {
        if (booking.getUser() == null || booking.getUser().getFullName() == null) {
            return "Quý khách";
        }

        return booking.getUser().getFullName();
    }

    private String getCustomerPhone(Booking booking) {
        if (booking.getUser() == null || booking.getUser().getPhone() == null) {
            return "Chưa cập nhật";
        }

        return booking.getUser().getPhone();
    }

    private String getRoomNumber(Booking booking) {
        if (booking.getRoom() == null || booking.getRoom().getRoomNumber() == null) {
            return "Chưa cập nhật";
        }

        return booking.getRoom().getRoomNumber();
    }

    private String getRoomTypeName(Booking booking) {
        Room room = booking.getRoom();

        if (room == null || room.getRoomType() == null || room.getRoomType().getName() == null) {
            return "Chưa cập nhật";
        }

        return room.getRoomType().getName();
    }

    private String formatMoney(Booking booking) {
        if (booking.getTotalPrice() == null) {
            return "0 đ";
        }

        return currencyFormatter.format(booking.getTotalPrice());
    }

    private String getBookingStatusText(Booking booking) {
        if (booking.getStatus() == null) {
            return "Chưa cập nhật";
        }

        return switch (booking.getStatus()) {
            case PENDING -> "Chờ xác nhận";
            case CONFIRMED -> "Đã xác nhận";
            case COMPLETED -> "Hoàn thành";
            case CANCELLED -> "Đã hủy";
            
        };
    }
}