package com.hotel.booking.repository;

import com.hotel.booking.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findAllByOrderByCreatedAtDesc();

    List<Post> findByActiveTrueOrderByCreatedAtDesc();

    Optional<Post> findBySlugAndActiveTrue(String slug);

    boolean existsBySlug(String slug);
}