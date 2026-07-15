package com.hotel.booking.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    @Column(nullable = false)
    private String fullName;
    
    private String phone;
    
    private String address;

    /*
     * Token dùng cho chức năng quên mật khẩu.
     * Khi người dùng yêu cầu quên mật khẩu,
     * hệ thống sẽ tạo token và gửi link về email.
     */
    private String resetPasswordToken;

    /*
     * Thời gian hết hạn của token.
     * Ví dụ: token chỉ có hiệu lực trong 15 phút.
     */
    private LocalDateTime resetPasswordTokenExpiry;
    
    @Column(nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean locked = false;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Role role = Role.USER;
    
    @Column(updatable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    public enum Role {
        USER, ADMIN
    }
}