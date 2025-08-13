package com.example.backend.security; // <--- This package matches your SecurityConfig

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "jwt") // This prefix matches "jwt." in application.properties
@Data // From Lombok, generates getters/setters
public class JwtProperties {
    private String secret;
    private long expiration; // Matches jwt.expiration
}