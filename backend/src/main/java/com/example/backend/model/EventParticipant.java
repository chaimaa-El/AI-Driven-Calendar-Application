package com.example.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.EqualsAndHashCode;

import java.util.UUID;

@Entity
@Table(name = "event_participants")
@Data
@NoArgsConstructor
@EqualsAndHashCode(of = {"event", "user"})
public class EventParticipant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = true) // This must be 'true'
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventPermission permission;

    @Column(name = "share_code", unique = true)
    private String shareCode;

    public EventParticipant(Event event, User user, EventPermission permission) {
        this.event = event;
        this.user = user;
        this.permission = permission;
    }

    public EventParticipant(Event event, EventPermission permission) {
        this.event = event;
        this.permission = permission;
        this.shareCode = UUID.randomUUID().toString();
    }

    public void generateShareCode() {
        this.shareCode = UUID.randomUUID().toString();
    }
}
