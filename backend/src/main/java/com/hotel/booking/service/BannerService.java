package com.hotel.booking.service;

import com.hotel.booking.dto.BannerDTO;
import com.hotel.booking.dto.BannerRequest;
import com.hotel.booking.entity.Banner;
import com.hotel.booking.repository.BannerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BannerService {

    private final BannerRepository bannerRepository;

    public List<BannerDTO> getActiveBanners() {
        return bannerRepository
                .findByActiveTrueOrderByDisplayOrderAscCreatedAtDesc()
                .stream()
                .map(BannerDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BannerDTO> getAllBanners() {
        return bannerRepository
                .findAllByOrderByDisplayOrderAscCreatedAtDesc()
                .stream()
                .map(BannerDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public BannerDTO createBanner(BannerRequest request) {
        Banner banner = Banner.builder()
                .title(request.getTitle())
                .subtitle(request.getSubtitle())
                .imageUrl(request.getImageUrl())
                .buttonText(request.getButtonText())
                .buttonLink(request.getButtonLink())
                .active(request.getActive() != null ? request.getActive() : true)
                .displayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : 1)
                .build();

        bannerRepository.save(banner);

        return BannerDTO.fromEntity(banner);
    }

    public BannerDTO updateBanner(Long id, BannerRequest request) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy banner"));

        banner.setTitle(request.getTitle());
        banner.setSubtitle(request.getSubtitle());
        banner.setImageUrl(request.getImageUrl());
        banner.setButtonText(request.getButtonText());
        banner.setButtonLink(request.getButtonLink());

        if (request.getActive() != null) {
            banner.setActive(request.getActive());
        }

        if (request.getDisplayOrder() != null) {
            banner.setDisplayOrder(request.getDisplayOrder());
        }

        bannerRepository.save(banner);

        return BannerDTO.fromEntity(banner);
    }

    public void deleteBanner(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy banner"));

        bannerRepository.delete(banner);
    }

    public BannerDTO toggleBanner(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy banner"));

        banner.setActive(!Boolean.TRUE.equals(banner.getActive()));

        bannerRepository.save(banner);

        return BannerDTO.fromEntity(banner);
    }
}