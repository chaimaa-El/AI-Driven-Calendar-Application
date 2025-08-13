package com.example.backend.repository;

import com.example.backend.model.EventParticipant;
import com.example.backend.model.User;
import com.example.backend.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository; // Added import for @Repository annotation

import java.util.List;
import java.util.Optional;

@Repository // Ensure this annotation is present
public interface EventParticipantRepository extends JpaRepository<EventParticipant, Long> {
    // Find a participant entry by event and user
    Optional<EventParticipant> findByEventAndUser(Event event, User user);

    // Find participant entries for a user (events shared with them)
    List<EventParticipant> findByUser(User user);

    // Find a participant entry by share code
    Optional<EventParticipant> findByShareCode(String shareCode);

    // Find all participants for a given event
    List<EventParticipant> findByEvent(Event event);

    // New method for deleting all participants associated with an event
    void deleteByEvent(Event event); // Added this method

    // New method for finding a general share link (where user is null)
    Optional<EventParticipant> findByEventAndUserIsNull(Event event); // Added this method
}
