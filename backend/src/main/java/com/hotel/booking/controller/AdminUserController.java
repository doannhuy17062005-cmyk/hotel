package com.hotel.booking.controller;

import com.hotel.booking.dto.AdminUserDTO;
import com.hotel.booking.dto.AdminUserRequest;
import com.hotel.booking.service.AdminUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    @GetMapping
    public List<AdminUserDTO> getAllUsers() {
        return adminUserService.getAllUsers();
    }

    @PostMapping
    public AdminUserDTO createUser(@RequestBody AdminUserRequest request) {
        return adminUserService.createUser(request);
    }

    @PutMapping("/{id}")
    public AdminUserDTO updateUser(
            @PathVariable Long id,
            @RequestBody AdminUserRequest request
    ) {
        return adminUserService.updateUser(id, request);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        adminUserService.deleteUser(id);
    }

    @PutMapping("/{id}/toggle-lock")
    public void toggleLockUser(@PathVariable Long id) {
        adminUserService.toggleLockUser(id);
    }
}