package com.hotel.booking.controller;

import com.hotel.booking.dto.PostDTO;
import com.hotel.booking.dto.PostRequest;
import com.hotel.booking.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping("/api/posts")
    public ResponseEntity<List<PostDTO>> getPublicPosts() {
        return ResponseEntity.ok(postService.getPublicPosts());
    }

    @GetMapping("/api/posts/{slug}")
    public ResponseEntity<PostDTO> getPublicPostDetail(@PathVariable String slug) {
        return ResponseEntity.ok(postService.getPublicPostDetail(slug));
    }

    @GetMapping("/api/admin/posts")
    public ResponseEntity<List<PostDTO>> getAllPostsForAdmin() {
        return ResponseEntity.ok(postService.getAllPostsForAdmin());
    }

    @PostMapping("/api/admin/posts")
    public ResponseEntity<PostDTO> createPost(@RequestBody PostRequest request) {
        return ResponseEntity.ok(postService.createPost(request));
    }

    @PutMapping("/api/admin/posts/{id}")
    public ResponseEntity<PostDTO> updatePost(
            @PathVariable Long id,
            @RequestBody PostRequest request
    ) {
        return ResponseEntity.ok(postService.updatePost(id, request));
    }

    @DeleteMapping("/api/admin/posts/{id}")
    public ResponseEntity<String> deletePost(@PathVariable Long id) {
        postService.deletePost(id);

        return ResponseEntity.ok("Xóa bài viết thành công");
    }
}