package com.hotel.booking.service;

import com.hotel.booking.dto.*;
import com.hotel.booking.entity.User;
import com.hotel.booking.repository.UserRepository;
import com.hotel.booking.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final EmailService emailService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã được đăng ký");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .address(request.getAddress())
                .role(User.Role.USER)
                .build();

        userRepository.save(user);

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

        String token = jwtService.generateToken(userDetails);

        return AuthResponse.fromUser(user, token);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

        String token = jwtService.generateToken(userDetails);

        return AuthResponse.fromUser(user, token);
    }

    public UserDTO getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        return UserDTO.fromEntity(user);
    }

    public UserDTO updateProfile(
            String email,
            UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }

        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }

        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }

        userRepository.save(user);

        return UserDTO.fromEntity(user);
    }

    /*
     * BƯỚC 1 CỦA QUÊN MẬT KHẨU:
     * Người dùng nhập email.
     * Nếu email tồn tại, hệ thống tạo token và gửi link đặt lại mật khẩu.
     */
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        /*
         * Không báo email có tồn tại hay không.
         * Cách này an toàn hơn, tránh bị dò email tài khoản.
         */
        if (user == null) {
            return;
        }

        String resetToken = UUID.randomUUID().toString();

        user.setResetPasswordToken(resetToken);
        user.setResetPasswordTokenExpiry(
                LocalDateTime.now().plusMinutes(15));

        userRepository.save(user);

        String resetLink = frontendUrl + "/reset-password?token=" + resetToken;

        emailService.sendResetPasswordEmail(
                user.getEmail(),
                resetLink);
    }

    /*
     * BƯỚC 2 CỦA QUÊN MẬT KHẨU:
     * Người dùng bấm link trong email,
     * nhập mật khẩu mới,
     * Backend kiểm tra token rồi đổi mật khẩu.
     */
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository
                .findByResetPasswordToken(request.getToken())
                .orElseThrow(() -> new RuntimeException(
                        "Link đặt lại mật khẩu không hợp lệ"));

        if (user.getResetPasswordTokenExpiry() == null ||
                user.getResetPasswordTokenExpiry()
                        .isBefore(LocalDateTime.now())) {
            throw new RuntimeException(
                    "Link đặt lại mật khẩu đã hết hạn");
        }

        /*
         * Không cho đặt mật khẩu mới trùng mật khẩu cũ.
         */
        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {
            throw new RuntimeException(
                    "Mật khẩu mới không được trùng với mật khẩu cũ");
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword()));

        /*
         * Xóa token sau khi đổi mật khẩu thành công,
         * để link cũ không dùng lại được nữa.
         */
        user.setResetPasswordToken(null);
        user.setResetPasswordTokenExpiry(null);

        userRepository.save(user);
    }
}