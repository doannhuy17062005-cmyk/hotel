package com.hotel.booking.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BannerRequest {

    @NotBlank(message = "Tiêu đề banner không được để trống")
    private String title;

    private String subtitle;

    @NotBlank(message = "Ảnh banner không được để trống")
    private String imageUrl;

    private String buttonText;

    private String buttonLink;

    private Boolean active;

    private Integer displayOrder;
}