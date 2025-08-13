// frontend/src/types.ts

// Enum for recurrence types (must match Java enum names)
export const RecurrenceType = {
  NONE: 'NONE',
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY',
  YEARLY: 'YEARLY',
} as const;
export type RecurrenceType = typeof RecurrenceType[keyof typeof RecurrenceType];

// Enum for days of the week (must match Java enum names if used as strings)
export const DayOfWeek = {
  MONDAY: 'MONDAY',
  TUESDAY: 'TUESDAY',
  WEDNESDAY: 'WEDNESDAY',
  THURSDAY: 'THURSDAY',
  FRIDAY: 'FRIDAY',
  SATURDAY: 'SATURDAY',
  SUNDAY: 'SUNDAY',
} as const;
export type DayOfWeek = typeof DayOfWeek[keyof typeof DayOfWeek];

// NEW: Enum for Event Permissions (must match Java enum names)
export const EventPermission = {
  OWNER: 'OWNER',
  EDITOR: 'EDITOR',
  VIEWER: 'VIEWER',
} as const;
export type EventPermission = typeof EventPermission[keyof typeof EventPermission];


// EventPayload: What you send to the backend for create/update
// 'id' is optional for creation, but present for updates
export interface EventPayload {
  id?: number;
  title: string;
  description: string;
  location?: string; // NEW: Added location field
  startDateTime: string; // ISO 8601 string (e.g., "2024-07-27T10:00:00Z")
  endDateTime: string;   // ISO 8601 string
  tags: string[];

  // Recurrence fields - all optional in payload if recurrenceType is NONE
  recurrenceType?: RecurrenceType;
  recurrenceFrequency?: number;
  recurrenceDaysOfWeek?: DayOfWeek[];
  recurrenceDayOfMonth?: number;
  recurrenceEndDate?: string;
}

// Event: What you receive from the backend (includes ID, user, etc.)
// This should match your backend's EventDTO structure for consistency.
export interface Event extends EventPayload {
  id: number; // ID is always present when received from backend

  // Owner information - directly from backend EventDTO
  userId: number; // CRITICAL FIX: Added userId directly
  ownerUsername: string; // Already present, confirmed correct

  // Sharing-related fields received from backend
  isShared: boolean; // Indicates if the event has any participants beyond the owner
  currentUserPermission: EventPermission; // Permission of the currently authenticated user for this event
}


// NEW: DTO for sharing requests (what frontend sends to backend)
export interface ShareRequest {
  targetUsername: string;
  permission: EventPermission;
}

// NEW: DTO for sharing responses (what backend sends to frontend)
export interface ShareResponse {
  message: string;
  shareLink?: string; // Optional, present if a link was generated
  eventId: number;
  targetUsername?: string; // Optional, present if an invite was sent
}


// Interface for User data (adjust based on your actual UserDTO from backend)
export interface User {
  id?: number; // ID might be optional for registration
  username: string;
  password?: string; // Password only for login/registration payload
  email?: string; // Assuming email is part of your user data
  // Add other user properties like roles if applicable
}

// Interface for authentication response (e.g., after login)
export interface AuthResponse {
  token: string;
  // You might include user details here, e.g., user: User;
}
