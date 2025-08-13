package com.example.backend.repository;

import com.example.backend.model.Tag;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag, Long> {
    // Custom method to find a Tag by its name
    Optional<Tag> findByName(String name);
}