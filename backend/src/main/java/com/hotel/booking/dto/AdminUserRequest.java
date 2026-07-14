package com.hotel.booking.dto;

import lombok.Data;

@Data
public class AdminUserRequest {
    private String email;
    private String password;
    private String fullName;
    private String phone;
    private String address;
    private String role;
}