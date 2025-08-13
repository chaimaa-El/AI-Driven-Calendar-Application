package com.example.backend.repository;

import com.example.backend.model.Event;
import com.example.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant; // Add this import
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByUser(User user);

    // --- NEW: Method to find events by user within a date range ---
    List<Event> findByUserAndStartDateTimeBetween(User user, Instant start, Instant end);
    // --- END NEW ---
}