package com.hotel.booking.service;

import com.hotel.booking.dto.AdminUserDTO;
import com.hotel.booking.dto.AdminUserRequest;
import com.hotel.booking.entity.User;
import com.hotel.booking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<AdminUserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(AdminUserDTO::fromEntity)
                .toList();
    }

    public AdminUserDTO createUser(AdminUserRequest request) {
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email không được để trống");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã tồn tại");
        }

        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Mật khẩu không được để trống");
        }

        User.Role role = User.Role.USER;

        if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
            role = User.Role.valueOf(request.getRole());
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .address(request.getAddress())
                .role(role)
                .build();

        userRepository.save(user);

        return AdminUserDTO.fromEntity(user);
    }

    public AdminUserDTO updateUser(Long id, AdminUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email đã tồn tại");
            }

            user.setEmail(request.getEmail());
        }

        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());

        if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
            user.setRole(User.Role.valueOf(request.getRole()));
        }

        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        userRepository.save(user);

        return AdminUserDTO.fromEntity(user);
    }

    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        if (user.getRole() == User.Role.ADMIN) {
            throw new RuntimeException("Không được xóa tài khoản Admin");
        }

        try {
            userRepository.delete(user);
        } catch (Exception exception) {
            throw new RuntimeException(
                    "Không thể xóa người dùng này vì đã có dữ liệu đặt phòng, liên hệ hoặc thanh toán liên quan");
        }
    }

    public void toggleLockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        if (user.getRole() == User.Role.ADMIN) {
            throw new RuntimeException("Không được khóa tài khoản Admin");
        }

        user.setLocked(!user.isLocked());
        userRepository.save(user);
    }
}