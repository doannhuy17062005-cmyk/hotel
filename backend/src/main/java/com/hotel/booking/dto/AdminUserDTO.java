package com.hotel.booking.dto;

import com.hotel.booking.entity.User;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AdminUserDTO {
    private Long id;
    private String email;
    private String fullName;
    private String phone;
    private String address;
    private String role;
    private Boolean locked;
    private LocalDateTime createdAt;

    public static AdminUserDTO fromEntity(User user) {
        return AdminUserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .address(user.getAddress())
                .role(user.getRole().name())
                .locked(user.isLocked())
                .createdAt(user.getCreatedAt())
                .build();
    }
}