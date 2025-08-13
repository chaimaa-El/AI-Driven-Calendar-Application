package com.example.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.ArrayList; // Import for ArrayList

@Entity
@Table(name = "events")
@Data
@EqualsAndHashCode(exclude = {"tags", "participants"}) // Exclude collections from equals/hashCode
@ToString(exclude = {"tags", "participants"}) // Exclude collections from toString
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Instant startDateTime;

    @Column(nullable = false)
    private Instant endDateTime;

    // NEW: Location field
    private String location; // Added location field

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE}, fetch = FetchType.LAZY)
    @JoinTable(
        name = "event_tags",
        joinColumns = @JoinColumn(name = "event_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new HashSet<>();

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<EventParticipant> participants = new HashSet<>();

    @Enumerated(EnumType.STRING)
    private RecurrenceType recurrenceType = RecurrenceType.NONE;

    private Integer recurrenceFrequency; // e.g., every 2 days, every 3 weeks
    private String recurrenceDaysOfWeek; // Comma-separated (e.g., "MONDAY,WEDNESDAY")
    private Integer recurrenceDayOfMonth; // 1-31 for monthly recurrence
    private Instant recurrenceEndDate; // When recurrence stops

    public Event() {
        // Default constructor
    }

    // Helper method to add a participant
    public void addParticipant(EventParticipant participant) {
        this.participants.add(participant);
        participant.setEvent(this);
    }

    // Helper method to remove a participant
    public void removeParticipant(EventParticipant participant) {
        this.participants.remove(participant);
        participant.setEvent(null);
    }
}
