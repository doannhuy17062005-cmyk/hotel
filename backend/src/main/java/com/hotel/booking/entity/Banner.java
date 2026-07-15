package com.hotel.booking.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "banners")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Banner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /*
     * Tiêu đề chính trên banner.
     * Ví dụ: Trải Nghiệm Đẳng Cấp 5 Sao
     */
    @Column(nullable = false)
    private String title;

    /*
     * Mô tả ngắn dưới tiêu đề.
     */
    @Column(columnDefinition = "TEXT")
    private String subtitle;

    /*
     * Đường dẫn ảnh banner.
     * Ví dụ: /uploads/banner-abc.jpg
     */
    @Column(nullable = false)
    private String imageUrl;

    /*
     * Chữ trên nút bấm.
     * Ví dụ: Đặt Phòng Ngay
     */
    private String buttonText;

    /*
     * Link khi bấm nút.
     * Ví dụ: /rooms
     */
    private String buttonLink;

    /*
     * Bật hoặc tắt banner.
     */
    @Builder.Default
    private Boolean active = true;

    /*
     * Thứ tự hiển thị banner.
     */
    @Builder.Default
    private Integer displayOrder = 1;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (active == null) {
            active = true;
        }

        if (displayOrder == null) {
            displayOrder = 1;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}