package com.hotel.booking.service;

import com.hotel.booking.dto.PostDTO;
import com.hotel.booking.dto.PostRequest;
import com.hotel.booking.entity.Post;
import com.hotel.booking.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;

    public List<PostDTO> getPublicPosts() {
        return postRepository.findByActiveTrueOrderByCreatedAtDesc()
                .stream()
                .map(PostDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<PostDTO> getAllPostsForAdmin() {
        return postRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(PostDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public PostDTO getPublicPostDetail(String slug) {
        Post post = postRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        return PostDTO.fromEntity(post);
    }

    public PostDTO createPost(PostRequest request) {
        validateRequest(request);

        String slug = generateUniqueSlug(request.getTitle());

        Post post = Post.builder()
                .title(request.getTitle())
                .slug(slug)
                .summary(request.getSummary())
                .content(request.getContent())
                .thumbnailUrl(request.getThumbnailUrl())
                .active(request.getActive() != null ? request.getActive() : true)
                .build();

        postRepository.save(post);

        return PostDTO.fromEntity(post);
    }

    public PostDTO updatePost(Long id, PostRequest request) {
        validateRequest(request);

        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));

        post.setTitle(request.getTitle());
        post.setSummary(request.getSummary());
        post.setContent(request.getContent());
        post.setThumbnailUrl(request.getThumbnailUrl());
        post.setActive(request.getActive() != null ? request.getActive() : true);

        postRepository.save(post);

        return PostDTO.fromEntity(post);
    }

    public void deletePost(Long id) {
        if (!postRepository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy bài viết");
        }

        postRepository.deleteById(id);
    }

    private void validateRequest(PostRequest request) {
        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            throw new RuntimeException("Tiêu đề bài viết không được để trống");
        }

        if (request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Nội dung bài viết không được để trống");
        }
    }

    private String generateUniqueSlug(String title) {
        String baseSlug = slugify(title);
        String slug = baseSlug;
        int count = 1;

        while (postRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + count;
            count++;
        }

        return slug;
    }

    private String slugify(String input) {
        String text = input.toLowerCase(Locale.ROOT);

        text = text.replace("đ", "d");

        String normalized = Normalizer.normalize(text, Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        text = pattern.matcher(normalized).replaceAll("");

        text = text.replaceAll("[^a-z0-9\\s-]", "");
        text = text.replaceAll("\\s+", "-");
        text = text.replaceAll("-+", "-");

        return text.replaceAll("^-|-$", "");
    }
}