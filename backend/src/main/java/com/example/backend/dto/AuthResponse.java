package com.example.backend.dto;

public class AuthResponse {
    private String token; // This will hold your JWT

    // Default constructor for Jackson (de)serialization
    public AuthResponse() {
    }

    public AuthResponse(String token) {
        this.token = token;
    }

    // Getter
    public String getToken() {
        return token;
    }

    // Setter (optional, but good practice for full DTO)
    public void setToken(String token) {
        this.token = token;
    }
}