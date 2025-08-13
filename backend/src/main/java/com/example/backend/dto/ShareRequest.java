// backend/src/main/java/com/example/backend/dto/ShareRequest.java
package com.example.backend.dto;

import com.example.backend.model.EventPermission;
// import lombok.Getter; // Uncomment if you are using Lombok
// import lombok.Setter; // Uncomment if you are using Lombok

// @Getter // Uncomment if you are using Lombok
// @Setter // Uncomment if you are using Lombok
public class ShareRequest {
    private String targetUsername; // Username of the user to invite
    private EventPermission permission; // Permission to grant (VIEWER, EDITOR)

    // Default constructor (required for JSON deserialization)
    public ShareRequest() {}

    // Manual Getters and Setters (if Lombok is not used/configured)
    public String getTargetUsername() {
        return targetUsername;
    }

    public void setTargetUsername(String targetUsername) {
        this.targetUsername = targetUsername;
    }

    public EventPermission getPermission() {
        return permission;
    }

    public void setPermission(EventPermission permission) {
        this.permission = permission;
    }
}
