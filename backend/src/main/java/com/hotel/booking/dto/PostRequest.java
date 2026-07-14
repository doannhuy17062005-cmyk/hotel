package com.hotel.booking.dto;

import lombok.Data;

@Data
public class PostRequest {

    private String title;

    private String summary;

    private String content;

    private String thumbnailUrl;

    private Boolean active;
}