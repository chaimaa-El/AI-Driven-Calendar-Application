package com.example.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize; // Will use later for role-based security
import org.springframework.security.core.Authentication; // To get current user details
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users") // Base path for user-related endpoints
public class UserController {

    @GetMapping("/me") // Example protected endpoint
    public ResponseEntity<String> getMyDetails() {
        // Get the currently authenticated user's details from the SecurityContext
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName(); // Get username

        return ResponseEntity.ok("Hello, " + username + "! You are authenticated.");
    }
}