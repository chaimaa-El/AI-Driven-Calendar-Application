package com.example.backend.dto;

import com.example.backend.model.Event;
import com.example.backend.model.EventPermission;
import com.example.backend.model.RecurrenceType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.Arrays;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventDTO {
    private Long id;
    private String title;
    private String description;
    private String location; // NEW: Added location field
    private String startDateTime; // CRITICAL: Changed to String
    private String endDateTime;   // CRITICAL: Changed to String
    private Set<String> tags;
    private RecurrenceType recurrenceType;
    private Integer recurrenceFrequency;
    private List<String> recurrenceDaysOfWeek;
    private Integer recurrenceDayOfMonth;
    private String recurrenceEndDate; // CRITICAL: Changed to String

    private Long userId; // Owner's ID
    private String ownerUsername; // Owner's username

    private EventPermission currentUserPermission;
    private Boolean isShared;

    public EventDTO(Event event) {
        this.id = event.getId();
        this.title = event.getTitle();
        this.description = event.getDescription();
        this.location = event.getLocation(); // NEW: Map location from entity
        this.startDateTime = event.getStartDateTime() != null ? event.getStartDateTime().toString() : null;
        this.endDateTime = event.getEndDateTime() != null ? event.getEndDateTime().toString() : null;
        this.tags = event.getTags() != null ?
                    event.getTags().stream().map(tag -> tag.getName()).collect(Collectors.toSet()) :
                    new HashSet<>();
        this.recurrenceType = event.getRecurrenceType();
        this.recurrenceFrequency = event.getRecurrenceFrequency();
        this.recurrenceDaysOfWeek = event.getRecurrenceDaysOfWeek() != null ?
                                    Arrays.asList(event.getRecurrenceDaysOfWeek().split(",")) :
                                    new ArrayList<>();
        this.recurrenceDayOfMonth = event.getRecurrenceDayOfMonth();
        this.recurrenceEndDate = event.getRecurrenceEndDate() != null ? event.getRecurrenceEndDate().toString() : null;
        this.userId = event.getUser() != null ? event.getUser().getId() : null;
        this.ownerUsername = event.getUser() != null ? event.getUser().getUsername() : null;
    }
}
