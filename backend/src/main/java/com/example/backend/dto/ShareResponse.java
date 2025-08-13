// backend/src/main/java/com/example/backend/dto/ShareResponse.java
package com.example.backend.dto;

// import lombok.Getter; // Uncomment if you are using Lombok
// import lombok.Setter; // Uncomment if you are using Lombok

// @Getter // Uncomment if you are using Lombok
// @Setter // Uncomment if you are using Lombok
public class ShareResponse {
    private String message;
    private String shareLink; // Will contain the full shareable URL if generated
    private Long eventId;
    private String targetUsername; // Only used for invite response

    // Constructor for invite response (message, eventId, targetUsername)
    public ShareResponse(String message, Long eventId, String targetUsername) {
        this.message = message;
        this.eventId = eventId;
        this.targetUsername = targetUsername;
        this.shareLink = null; // Ensure shareLink is null for this constructor
    }

    // Constructor for share link response (message, shareLink, eventId)
    public ShareResponse(String message, String shareLink, Long eventId) {
        this.message = message;
        this.shareLink = shareLink;
        this.eventId = eventId;
        this.targetUsername = null; // Ensure targetUsername is null for this constructor
    }

    // Default constructor (required for JSON deserialization)
    public ShareResponse() {}

    // Manual Getters and Setters (if Lombok is not used/configured)
    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getShareLink() {
        return shareLink;
    }

    public void setShareLink(String shareLink) {
        this.shareLink = shareLink;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getTargetUsername() {
        return targetUsername;
    }

    public void setTargetUsername(String targetUsername) {
        this.targetUsername = targetUsername;
    }
}
