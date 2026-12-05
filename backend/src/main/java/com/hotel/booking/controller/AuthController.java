package com.hotel.booking.controller;

import com.hotel.booking.dto.*;
import com.hotel.booking.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    
    @PostMapping("/auth/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        return ResponseEntity.ok(
                authService.register(request)
        );
    }
    
    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        return ResponseEntity.ok(
                authService.login(request)
        );
    }

    /*
     * QUÊN MẬT KHẨU
     * Người dùng nhập email.
     * Nếu email tồn tại, hệ thống gửi link đặt lại mật khẩu.
     */
    @PostMapping("/auth/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {
        authService.forgotPassword(request);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Nếu email tồn tại, hệ thống đã gửi hướng dẫn đặt lại mật khẩu."
                )
        );
    }

    /*
     * ĐẶT LẠI MẬT KHẨU
     * Người dùng bấm link trong email rồi nhập mật khẩu mới.
     */
    @PostMapping("/auth/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {
        authService.resetPassword(request);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Đặt lại mật khẩu thành công."
                )
        );
    }
    
    @GetMapping("/user/profile")
    public ResponseEntity<UserDTO> getProfile(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                authService.getProfile(authentication.getName())
        );
    }
    
    @PutMapping("/user/profile")
    public ResponseEntity<UserDTO> updateProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(
                authService.updateProfile(
                        authentication.getName(),
                        request
                )
        );
    }
}