// backend/src/main/java/com/example/backend/model/EventPermission.java
package com.example.backend.model;

public enum EventPermission {
    OWNER,   // The original creator of the event
    EDITOR,  // Can view, edit, and delete occurrences (but not the series itself if owner-only)
    VIEWER   // Can only view the event
}
