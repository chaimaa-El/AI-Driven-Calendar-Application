package com.example.backend.security;

import com.example.backend.service.UserService; // To load user details
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil; // For JWT validation
    @Autowired
    private UserService userService; // To load user details by username

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String username;

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            // No JWT in header or not a Bearer token, continue without authentication
            filterChain.doFilter(request, response);
            return;
        }

        jwt = authHeader.substring(7); // Extract token (remove "Bearer ")

        try {
            username = jwtUtil.extractUsername(jwt); // Get username from token

            if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                // If username is valid and no authentication is currently set in context
                UserDetails userDetails = this.userService.loadUserByUsername(username); // Load user details (will need to implement this in UserService)

                if (jwtUtil.validateToken(jwt, userDetails)) {
                    // If token is valid, create an authentication object
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    // Set authentication in SecurityContextHolder
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (Exception e) {
            // Log the exception for debugging (e.g., token expired, invalid signature)
            System.err.println("Cannot set user authentication: " + e.getMessage());
            // Optionally, you might want to return an Unauthorized (401) error here
            // response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            // return;
        }

        // Continue the filter chain
        filterChain.doFilter(request, response);
    }
}