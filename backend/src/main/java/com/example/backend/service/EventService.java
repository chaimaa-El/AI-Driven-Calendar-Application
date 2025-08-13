package com.example.backend.service;

import com.example.backend.model.Event;
import com.example.backend.model.User;
import com.example.backend.model.Tag;
import com.example.backend.model.RecurrenceType;
import com.example.backend.model.EventPermission;
import com.example.backend.model.EventParticipant;
import com.example.backend.repository.EventRepository;
import com.example.backend.repository.TagRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.EventParticipantRepository;
import com.example.backend.dto.EventDTO;
import com.example.backend.dto.ShareRequest;
import com.example.backend.dto.ShareResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.DayOfWeek;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.util.Arrays;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final UserService userService;
    private final TagRepository tagRepository;
    private final UserRepository userRepository;
    private final EventParticipantRepository eventParticipantRepository;

    public EventService(EventRepository eventRepository, UserService userService, TagRepository tagRepository, UserRepository userRepository, EventParticipantRepository eventParticipantRepository) {
        this.eventRepository = eventRepository;
        this.userService = userService;
        this.tagRepository = tagRepository;
        this.userRepository = userRepository;
        this.eventParticipantRepository = eventParticipantRepository;
    }

    private Set<Tag> getOrCreateTags(Set<String> tagNames) {
        Set<Tag> tags = new HashSet<>();
        if (tagNames != null) {
            for (String tagName : tagNames) {
                if (tagName != null && !tagName.trim().isEmpty()) {
                    String trimmedTagName = tagName.trim();
                    Tag tag = tagRepository.findByName(trimmedTagName)
                                   .orElseGet(() -> tagRepository.save(new Tag(trimmedTagName)));
                    tags.add(tag);
                }
            }
        }
        return tags;
    }

    private boolean isEventWithinRange(Instant eventStart, Instant eventEnd, Instant rangeStart, Instant rangeEnd) {
        if (eventStart == null || eventEnd == null) {
            return false;
        }
        boolean startsAfterRangeEnd = (rangeEnd != null) && eventStart.isAfter(rangeEnd);
        boolean endsBeforeRangeStart = (rangeStart != null) && eventEnd.isBefore(rangeStart);
        return !startsAfterRangeEnd && !endsBeforeRangeStart;
    }

    @Transactional(readOnly = true)
    public List<EventDTO> getEventsForCurrentUser(Instant startDate, Instant endDate) {
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No authenticated user found.");
        }

        List<Event> ownedBaseEvents = eventRepository.findByUser(currentUser);
        List<EventParticipant> sharedEventParticipants = eventParticipantRepository.findByUser(currentUser);

        Set<Event> allRelevantEvents = new HashSet<>();

        for (Event baseEvent : ownedBaseEvents) {
            if (baseEvent.getStartDateTime() == null || baseEvent.getEndDateTime() == null) {
                System.err.println("Warning: Owned event with ID " + baseEvent.getId() + " has null start/end date. Skipping.");
                continue;
            }
            allRelevantEvents.add(baseEvent);
        }

        for (EventParticipant participant : sharedEventParticipants) {
            Event sharedEvent = participant.getEvent();
            if (sharedEvent != null && sharedEvent.getStartDateTime() != null && sharedEvent.getEndDateTime() != null) {
                allRelevantEvents.add(sharedEvent);
            } else {
                System.err.println("Warning: Shared event participant for event ID " + (participant.getEvent() != null ? participant.getEvent().getId() : "null") + " has null event or event dates. Skipping.");
            }
        }

        List<EventDTO> allOccurrencesDTOs = new ArrayList<>();

        for (Event baseEvent : allRelevantEvents) {
            if (baseEvent.getRecurrenceType() != RecurrenceType.NONE) {
                allOccurrencesDTOs.addAll(
                    generateOccurrences(baseEvent, startDate, endDate).stream()
                        .map(occurrence -> convertEventToDTOWithPermission(occurrence, currentUser))
                        .collect(Collectors.toList())
                );
            } else {
                if (isEventWithinRange(baseEvent.getStartDateTime(), baseEvent.getEndDateTime(), startDate, endDate)) {
                    allOccurrencesDTOs.add(convertEventToDTOWithPermission(baseEvent, currentUser));
                }
            }
        }

        return allOccurrencesDTOs;
    }

    @Transactional(readOnly = true)
    public Optional<EventDTO> getEventByIdForCurrentUser(Long id) {
        User currentUser = getCurrentAuthenticatedUser();
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with ID: " + id));

        if (event.getUser().equals(currentUser)) {
            return Optional.of(convertEventToDTOWithPermission(event, currentUser));
        }

        Optional<EventParticipant> participant = eventParticipantRepository.findByEventAndUser(event, currentUser);
        if (participant.isPresent()) {
            return Optional.of(convertEventToDTOWithPermission(event, currentUser));
        }

        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not authorized to view this event.");
    }

    @Transactional
    public EventDTO saveEvent(EventDTO eventDTO) {
        User currentUser = getCurrentAuthenticatedUser();
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No authenticated user found to save event.");
        }

        Event newEvent = new Event();
        newEvent.setTitle(eventDTO.getTitle());
        newEvent.setDescription(eventDTO.getDescription());
        newEvent.setLocation(eventDTO.getLocation()); // NEW: Set location
        newEvent.setStartDateTime(eventDTO.getStartDateTime() != null ? Instant.parse(eventDTO.getStartDateTime()) : null);
        newEvent.setEndDateTime(eventDTO.getEndDateTime() != null ? Instant.parse(eventDTO.getEndDateTime()) : null);
        newEvent.setUser(currentUser);
        newEvent.setTags(getOrCreateTags(eventDTO.getTags()));

        newEvent.setRecurrenceType(eventDTO.getRecurrenceType() != null ? eventDTO.getRecurrenceType() : RecurrenceType.NONE);
        newEvent.setRecurrenceFrequency(eventDTO.getRecurrenceFrequency());
        newEvent.setRecurrenceEndDate(eventDTO.getRecurrenceEndDate() != null ? Instant.parse(eventDTO.getRecurrenceEndDate()) : null);

        if (eventDTO.getRecurrenceDaysOfWeek() != null && !eventDTO.getRecurrenceDaysOfWeek().isEmpty()) {
            newEvent.setRecurrenceDaysOfWeek(String.join(",", eventDTO.getRecurrenceDaysOfWeek()));
        } else {
            newEvent.setRecurrenceDaysOfWeek(null);
        }
        newEvent.setRecurrenceDayOfMonth(eventDTO.getRecurrenceDayOfMonth());

        Event savedEvent = eventRepository.save(newEvent);

        EventParticipant ownerParticipant = new EventParticipant(savedEvent, currentUser, EventPermission.OWNER);
        eventParticipantRepository.save(ownerParticipant);
        savedEvent.addParticipant(ownerParticipant);

        return convertEventToDTOWithPermission(savedEvent, currentUser);
    }

    @Transactional
    public EventDTO updateEvent(Long id, EventDTO updatedEventDTO) {
        User currentUser = getCurrentAuthenticatedUser();
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with ID: " + id));

        EventPermission permission = getPermissionForUser(event, currentUser);
        if (permission == null || (permission != EventPermission.OWNER && permission != EventPermission.EDITOR)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not authorized to update this event.");
        }

        event.setTitle(updatedEventDTO.getTitle());
        event.setDescription(updatedEventDTO.getDescription());
        event.setLocation(updatedEventDTO.getLocation()); // NEW: Update location
        event.setStartDateTime(updatedEventDTO.getStartDateTime() != null ? Instant.parse(updatedEventDTO.getStartDateTime()) : null);
        event.setEndDateTime(updatedEventDTO.getEndDateTime() != null ? Instant.parse(updatedEventDTO.getEndDateTime()) : null);
        event.setTags(getOrCreateTags(updatedEventDTO.getTags()));

        event.setRecurrenceType(updatedEventDTO.getRecurrenceType() != null ? updatedEventDTO.getRecurrenceType() : RecurrenceType.NONE);
        event.setRecurrenceFrequency(updatedEventDTO.getRecurrenceFrequency());
        event.setRecurrenceEndDate(updatedEventDTO.getRecurrenceEndDate() != null ? Instant.parse(updatedEventDTO.getRecurrenceEndDate()) : null);

        if (updatedEventDTO.getRecurrenceDaysOfWeek() != null && !updatedEventDTO.getRecurrenceDaysOfWeek().isEmpty()) {
            event.setRecurrenceDaysOfWeek(String.join(",", updatedEventDTO.getRecurrenceDaysOfWeek()));
        } else {
            event.setRecurrenceDaysOfWeek(null);
        }
        event.setRecurrenceDayOfMonth(updatedEventDTO.getRecurrenceDayOfMonth());

        Event savedEvent = eventRepository.save(event);
        return convertEventToDTOWithPermission(savedEvent, currentUser);
    }

    @Transactional
    public void deleteEvent(Long id) {
        User currentUser = getCurrentAuthenticatedUser();
        Event event = eventRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with ID: " + id));

        if (!event.getUser().equals(currentUser)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User not authorized to delete this event.");
        }
        
        eventParticipantRepository.deleteByEvent(event);
        eventRepository.delete(event);
    }

    @Transactional
    public ShareResponse inviteUserToEvent(Long eventId, String targetUsername, EventPermission permission, String currentUsername) {
        User owner = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));

        if (!event.getUser().equals(owner)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the event owner can invite users.");
        }

        User targetUser = userRepository.findByUsername(targetUsername)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Target user '" + targetUsername + "' not found."));

        if (targetUser.equals(owner)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot invite yourself to your own event.");
        }

        Optional<EventParticipant> existingParticipant = eventParticipantRepository.findByEventAndUser(event, targetUser);
        if (existingParticipant.isPresent()) {
            EventParticipant participant = existingParticipant.get();
            if (participant.getPermission().equals(permission)) {
                return new ShareResponse("User '" + targetUsername + "' already has " + permission.name().toLowerCase() + " permission for this event.", event.getId(), targetUser.getUsername());
            } else {
                participant.setPermission(permission);
                eventParticipantRepository.save(participant);
                return new ShareResponse("User '" + targetUsername + "' permission updated to " + permission.name().toLowerCase() + ".", event.getId(), targetUser.getUsername());
            }
        } else {
            EventParticipant newParticipant = new EventParticipant(event, targetUser, permission);
            eventParticipantRepository.save(newParticipant);
            event.addParticipant(newParticipant);
            return new ShareResponse("User '" + targetUser.getUsername() + "' invited to event with " + permission.name().toLowerCase() + " permission.", event.getId(), targetUser.getUsername());
        }
    }

    @Transactional
    public ShareResponse generateShareLink(Long eventId, String currentUsername) {
        User owner = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found."));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));

        if (!event.getUser().equals(owner)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the event owner can generate share links.");
        }

        Optional<EventParticipant> existingGeneralShareLink = eventParticipantRepository.findByEventAndUserIsNull(event);

        EventParticipant generalShareLink;
        if (existingGeneralShareLink.isPresent()) {
            generalShareLink = existingGeneralShareLink.get();
            generalShareLink.setShareCode(UUID.randomUUID().toString());
            eventParticipantRepository.save(generalShareLink);
        } else {
            generalShareLink = new EventParticipant(event, EventPermission.VIEWER);
            eventParticipantRepository.save(generalShareLink);
        }

        String frontendBaseUrl = "http://localhost:5173";
        String fullShareLink = frontendBaseUrl + "/accept-invite/" + generalShareLink.getShareCode();

        return new ShareResponse("Share link generated successfully.", fullShareLink, event.getId());
    }

    @Transactional
    public EventDTO acceptShareInvitation(String shareCode, String currentUsername) {
        EventParticipant participantEntry = eventParticipantRepository.findByShareCode(shareCode)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid or expired share code."));

        Event event = participantEntry.getEvent();
        if (event == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event associated with share code not found.");
        }

        User loggedInUser = null;
        if (currentUsername != null) {
            loggedInUser = userRepository.findByUsername(currentUsername)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Logged-in user not found."));
        }

        if (participantEntry.getUser() != null) { // Specific User Invitation
            if (loggedInUser == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in to accept this specific invitation.");
            }
            if (!participantEntry.getUser().equals(loggedInUser)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This invitation is not for you.");
            }
            return convertEventToDTOWithPermission(event, loggedInUser);
        } else { // General Share Link
            if (loggedInUser == null) {
                return convertEventToDTOWithPermission(event, null);
            }

            if (event.getUser().equals(loggedInUser) || eventParticipantRepository.findByEventAndUser(event, loggedInUser).isPresent()) {
                return convertEventToDTOWithPermission(event, loggedInUser);
            }

            EventParticipant newParticipant = new EventParticipant(event, loggedInUser, EventPermission.VIEWER);
            eventParticipantRepository.save(newParticipant);
            event.addParticipant(newParticipant);

            return convertEventToDTOWithPermission(event, loggedInUser);
        }
    }

    private User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal() instanceof String) {
            return null;
        }
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername())
           .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Authenticated user not found in database."));
    }

    private EventDTO convertEventToDTOWithPermission(Event event, User currentUser) {
        EventDTO dto = new EventDTO();
        dto.setId(event.getId());
        dto.setTitle(event.getTitle());
        dto.setDescription(event.getDescription());
        dto.setLocation(event.getLocation()); // NEW: Map location to DTO
        dto.setStartDateTime(event.getStartDateTime() != null ? event.getStartDateTime().toString() : null);
        dto.setEndDateTime(event.getEndDateTime() != null ? event.getEndDateTime().toString() : null);
        dto.setTags(event.getTags().stream().map(Tag::getName).collect(Collectors.toSet()));
        dto.setRecurrenceType(event.getRecurrenceType());
        dto.setRecurrenceFrequency(event.getRecurrenceFrequency());
        dto.setRecurrenceDaysOfWeek(event.getRecurrenceDaysOfWeek() != null ? Arrays.asList(event.getRecurrenceDaysOfWeek().split(",")) : new ArrayList<>());
        dto.setRecurrenceDayOfMonth(event.getRecurrenceDayOfMonth());
        dto.setRecurrenceEndDate(event.getRecurrenceEndDate() != null ? event.getRecurrenceEndDate().toString() : null);
        
        if (event.getUser() != null) {
            dto.setUserId(event.getUser().getId());
            dto.setOwnerUsername(event.getUser().getUsername());
        }

        if (currentUser != null) {
            if (event.getUser().equals(currentUser)) {
                dto.setCurrentUserPermission(EventPermission.OWNER);
            } else {
                event.getParticipants().stream()
                    .filter(p -> p.getUser() != null && p.getUser().equals(currentUser))
                    .findFirst()
                    .ifPresent(p -> dto.setCurrentUserPermission(p.getPermission()));
            }
        }

        boolean isShared = event.getParticipants().stream()
                .anyMatch(p -> p.getUser() != null && !p.getUser().equals(event.getUser()));
        if (!isShared) {
            isShared = eventParticipantRepository.findByEventAndUserIsNull(event).isPresent();
        }
        dto.setIsShared(isShared);

        return dto;
    }

    private EventPermission getPermissionForUser(Event event, User user) {
        if (user == null) {
            return null;
        }
        if (event.getUser().equals(user)) {
            return EventPermission.OWNER;
        }
        return event.getParticipants().stream()
                .filter(p -> p.getUser() != null && p.getUser().equals(user))
                .map(EventParticipant::getPermission)
                .findFirst()
                .orElse(null);
    }

    private List<Event> generateOccurrences(Event baseEvent, Instant queryStartDate, Instant queryEndDate) {
        List<Event> occurrences = new ArrayList<>();

        if (baseEvent.getStartDateTime() == null || baseEvent.getEndDateTime() == null) {
            System.err.println("Warning: Base recurring event with ID " + baseEvent.getId() + " has null start/end date. Cannot generate occurrences.");
            return occurrences;
        }

        if (baseEvent.getRecurrenceType() == RecurrenceType.NONE) {
            if (isEventWithinRange(baseEvent.getStartDateTime(), baseEvent.getEndDateTime(), queryStartDate, queryEndDate)) {
                occurrences.add(baseEvent);
            }
            return occurrences;
        }

        Instant currentOccurrenceStart = baseEvent.getStartDateTime();
        long durationMillis = ChronoUnit.MILLIS.between(baseEvent.getStartDateTime(), baseEvent.getEndDateTime());

        Integer frequency = baseEvent.getRecurrenceFrequency() != null && baseEvent.getRecurrenceFrequency() > 0 ? baseEvent.getRecurrenceFrequency() : 1;

        while (true) {
            Instant currentOccurrenceEnd = currentOccurrenceStart.plusMillis(durationMillis);

            if (queryEndDate != null && currentOccurrenceStart.isAfter(queryEndDate)) {
                break;
            }

            if (baseEvent.getRecurrenceEndDate() != null && currentOccurrenceStart.isAfter(baseEvent.getRecurrenceEndDate())) {
                break;
            }

            boolean shouldAdd = false;
            java.time.LocalDateTime currentLocalStart = java.time.LocalDateTime.ofInstant(currentOccurrenceStart, ZoneOffset.UTC);

            java.time.LocalDateTime baseLocalStart = null;
            if (baseEvent.getStartDateTime() != null) {
                baseLocalStart = java.time.LocalDateTime.ofInstant(baseEvent.getStartDateTime(), ZoneOffset.UTC);
            }

            switch (baseEvent.getRecurrenceType()) {
                case DAILY:
                    shouldAdd = true;
                    break;
                case WEEKLY:
                    if (baseEvent.getRecurrenceDaysOfWeek() != null && !baseEvent.getRecurrenceDaysOfWeek().isEmpty()) {
                        Set<DayOfWeek> recurringDays = Arrays.stream(baseEvent.getRecurrenceDaysOfWeek().split(","))
                                .map(String::trim)
                                .map(DayOfWeek::valueOf)
                                .collect(Collectors.toSet());
                        if (recurringDays.contains(currentLocalStart.getDayOfWeek())) {
                            shouldAdd = true;
                        }
                    } else {
                        System.err.println("Warning: Weekly recurring event with ID " + baseEvent.getId() + " has no recurrenceDaysOfWeek. Skipping occurrence generation for this week.");
                    }
                    break;
                case MONTHLY:
                    if (baseEvent.getRecurrenceDayOfMonth() != null &&
                        currentLocalStart.getDayOfMonth() == baseEvent.getRecurrenceDayOfMonth()) {
                        shouldAdd = true;
                    } else {
                        System.err.println("Warning: Monthly recurring event with ID " + baseEvent.getId() + " has no recurrenceDayOfMonth or current day doesn't match. Skipping occurrence generation for this month.");
                    }
                    break;
                case YEARLY:
                    if (baseLocalStart != null &&
                        currentLocalStart.getMonth() == baseLocalStart.getMonth() &&
                        currentLocalStart.getDayOfMonth() == baseLocalStart.getDayOfMonth()) {
                        shouldAdd = true;
                    } else {
                        System.err.println("Warning: Yearly recurring event with ID " + baseEvent.getId() + " has no baseLocalStart or current date doesn't match. Skipping occurrence generation for this year.");
                    }
                    break;
                case NONE:
                    break;
            }

            if (shouldAdd) {
                Event occurrence = new Event();
                occurrence.setId(baseEvent.getId());
                occurrence.setTitle(baseEvent.getTitle());
                occurrence.setDescription(baseEvent.getDescription());
                occurrence.setLocation(baseEvent.getLocation()); // NEW: Set location for occurrence
                occurrence.setStartDateTime(currentOccurrenceStart);
                occurrence.setEndDateTime(currentOccurrenceEnd);
                occurrence.setUser(baseEvent.getUser());
                occurrence.setTags(baseEvent.getTags());

                occurrence.setRecurrenceType(baseEvent.getRecurrenceType());
                occurrence.setRecurrenceFrequency(baseEvent.getRecurrenceFrequency());
                occurrence.setRecurrenceEndDate(baseEvent.getRecurrenceEndDate());
                occurrence.setRecurrenceDaysOfWeek(baseEvent.getRecurrenceDaysOfWeek());
                occurrence.setRecurrenceDayOfMonth(baseEvent.getRecurrenceDayOfMonth());

                if (isEventWithinRange(occurrence.getStartDateTime(), occurrence.getEndDateTime(), queryStartDate, queryEndDate)) {
                    occurrences.add(occurrence);
                }
            }

            if (frequency == null || frequency <= 0) {
                System.err.println("Error: Invalid recurrence frequency for event ID " + baseEvent.getId() + ". Breaking loop.");
                break;
            }

            switch (baseEvent.getRecurrenceType()) {
                case DAILY:
                    currentOccurrenceStart = currentOccurrenceStart.plus(frequency, ChronoUnit.DAYS);
                    break;
                case WEEKLY:
                    currentOccurrenceStart = currentOccurrenceStart.plus(frequency, ChronoUnit.WEEKS);
                    break;
                case MONTHLY:
                    currentOccurrenceStart = currentOccurrenceStart.plus(frequency, ChronoUnit.MONTHS);
                    break;
                case YEARLY:
                    currentOccurrenceStart = currentOccurrenceStart.plus(frequency, ChronoUnit.YEARS);
                    break;
                case NONE:
                    break;
            }
        }
        return occurrences;
    }
}
