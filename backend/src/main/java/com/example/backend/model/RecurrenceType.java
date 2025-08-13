// src/main/java/com/example/backend/model/RecurrenceType.java
package com.example.backend.model;

public enum RecurrenceType {
    NONE,    // Not a recurring event
    DAILY,   // Repeats every X days
    WEEKLY,  // Repeats every X weeks on specific days of the week
    MONTHLY, // Repeats every X months on a specific day of the month or week of the month
    YEARLY   // Repeats every X years on a specific month and day
}