package com.example.backend.controller;

import com.example.backend.dto.EventDTO;
import com.example.backend.dto.ShareRequest; // Import ShareRequest DTO
import com.example.backend.dto.ShareResponse; // Import ShareResponse DTO
import com.example.backend.service.EventService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException; // Import for throwing specific HTTP errors

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return null;
        }
        return authentication.getName();
    }

    @GetMapping
    public ResponseEntity<List<EventDTO>> getAllEvents(
            @RequestParam(required = false) Long startMillis,
            @RequestParam(required = false) Long endMillis) {

        Instant startDate = (startMillis != null) ? Instant.ofEpochMilli(startMillis) : null;
        Instant endDate = (endMillis != null) ? Instant.ofEpochMilli(endMillis) : null;

        List<EventDTO> events = eventService.getEventsForCurrentUser(startDate, endDate);
        return ResponseEntity.ok(events);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventDTO> getEventById(@PathVariable Long id) {
        return eventService.getEventByIdForCurrentUser(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<EventDTO> createEvent(@RequestBody EventDTO eventDTO) {
        EventDTO createdEvent = eventService.saveEvent(eventDTO);
        return new ResponseEntity<>(createdEvent, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EventDTO> updateEvent(@PathVariable Long id, @RequestBody EventDTO eventDTO) {
        EventDTO updatedEvent = eventService.updateEvent(id, eventDTO);
        return ResponseEntity.ok(updatedEvent);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    // --- NEW SHARING ENDPOINTS ---

    @PostMapping("/{eventId}/share/invite")
    public ResponseEntity<ShareResponse> inviteUserToEvent(@PathVariable Long eventId, @RequestBody ShareRequest shareRequest) {
        String currentUsername = getCurrentUsername();
        if (currentUsername == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated.");
        }
        try {
            ShareResponse response = eventService.inviteUserToEvent(eventId, shareRequest.getTargetUsername(), shareRequest.getPermission(), currentUsername);
            return ResponseEntity.ok(response);
        } catch (ResponseStatusException e) {
            throw e; // Re-throw specific HTTP exceptions
        } catch (Exception e) {
            // Catch any other unexpected exceptions and return a generic bad request or internal server error
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    @PostMapping("/{eventId}/share/link")
    public ResponseEntity<ShareResponse> generateShareLink(@PathVariable Long eventId) {
        String currentUsername = getCurrentUsername();
        if (currentUsername == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated.");
        }
        try {
            ShareResponse response = eventService.generateShareLink(eventId, currentUsername);
            return ResponseEntity.ok(response);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    @GetMapping("/accept-invite/{shareCode}")
    public ResponseEntity<EventDTO> acceptShareInvitation(@PathVariable String shareCode) {
        String currentUsername = getCurrentUsername(); // User might be logged in or anonymous
        try {
            EventDTO event = eventService.acceptShareInvitation(shareCode, currentUsername);
            return ResponseEntity.ok(event);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }
    // --- END NEW SHARING ENDPOINTS ---
}
