package com.hotel.booking.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "posts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Tiêu đề bài viết
    @Column(nullable = false)
    private String title;

    // Slug dùng cho đường dẫn chi tiết bài viết
    @Column(nullable = false, unique = true)
    private String slug;

    // Mô tả ngắn
    @Column(columnDefinition = "TEXT")
    private String summary;

    // Nội dung chi tiết từ CKEditor
    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String content;

    // Ảnh đại diện bài viết
    private String thumbnailUrl;

    // Ẩn / hiện bài viết
    private Boolean active;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (active == null) {
            active = true;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}