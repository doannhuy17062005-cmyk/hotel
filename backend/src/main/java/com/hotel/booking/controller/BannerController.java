package com.hotel.booking.controller;

import com.hotel.booking.dto.BannerDTO;
import com.hotel.booking.dto.BannerRequest;
import com.hotel.booking.service.BannerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BannerController {

    private final BannerService bannerService;

    /*
     * Khách hàng xem banner đang bật.
     */
    @GetMapping("/banners/active")
    public ResponseEntity<List<BannerDTO>> getActiveBanners() {
        return ResponseEntity.ok(
                bannerService.getActiveBanners()
        );
    }

    /*
     * Admin lấy toàn bộ banner.
     */
    @GetMapping("/admin/banners")
    public ResponseEntity<List<BannerDTO>> getAllBanners() {
        return ResponseEntity.ok(
                bannerService.getAllBanners()
        );
    }

    /*
     * Admin thêm banner.
     */
    @PostMapping("/admin/banners")
    public ResponseEntity<BannerDTO> createBanner(
            @Valid @RequestBody BannerRequest request
    ) {
        return ResponseEntity.ok(
                bannerService.createBanner(request)
        );
    }

    /*
     * Admin sửa banner.
     */
    @PutMapping("/admin/banners/{id}")
    public ResponseEntity<BannerDTO> updateBanner(
            @PathVariable Long id,
            @Valid @RequestBody BannerRequest request
    ) {
        return ResponseEntity.ok(
                bannerService.updateBanner(id, request)
        );
    }

    /*
     * Admin bật / tắt banner.
     */
    @PutMapping("/admin/banners/{id}/toggle")
    public ResponseEntity<BannerDTO> toggleBanner(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                bannerService.toggleBanner(id)
        );
    }

    /*
     * Admin xóa banner.
     */
    @DeleteMapping("/admin/banners/{id}")
    public ResponseEntity<Map<String, String>> deleteBanner(
            @PathVariable Long id
    ) {
        bannerService.deleteBanner(id);

        return ResponseEntity.ok(
                Map.of("message", "Xóa banner thành công")
        );
    }
}