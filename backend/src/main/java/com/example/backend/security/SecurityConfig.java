// backend/src/main/java/com/example/backend/security/SecurityConfig.java
package com.example.backend.security;

import com.example.backend.service.UserService; // Keep if still used for UserDetailsService
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import java.util.Arrays; // Import Arrays for Arrays.asList()

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationConfiguration authenticationConfiguration;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthFilter, AuthenticationConfiguration authenticationConfiguration) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.authenticationConfiguration = authenticationConfiguration;
    }

    @Bean
    public AuthenticationManager authenticationManager() throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .headers(headers -> headers.frameOptions(frameOptions -> frameOptions.sameOrigin()))
            .cors(cors -> cors.configurationSource(corsConfigurationSource())) // Use the corsConfigurationSource bean
            .authorizeHttpRequests(authorize -> authorize
                .requestMatchers("/api/auth/**").permitAll() // Allow public access to auth endpoints
                .requestMatchers("/h2-console/**").permitAll() // Allow H2 console access if you're using it
                // Allow access to accept-invite endpoint without authentication
                .requestMatchers("/api/events/accept-invite/**").permitAll()
                .requestMatchers("/api/**").authenticated() // All other /api/ paths require authentication
                .anyRequest().authenticated() // Any other request also requires authentication
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // This bean provides the CORS configuration
    @Bean
    public UrlBasedCorsConfigurationSource corsConfigurationSource() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        // *** CRITICAL FIX: Set to your frontend's confirmed URL and port ***
        config.addAllowedOrigin("http://localhost:5173"); // Your frontend is running on this port
        // If you need to allow multiple origins in the future, you can use:
        // config.setAllowedOrigins(Arrays.asList("http://localhost:5173", "http://another-frontend-domain.com"));

        config.addAllowedHeader("*"); // Allow all headers
        config.addAllowedMethod("*"); // Allow all methods (GET, POST, PUT, DELETE, OPTIONS, etc.)
        source.registerCorsConfiguration("/**", config); // Apply this CORS config to all paths
        return source;
    }

    // The duplicate corsFilter bean is removed as it's typically redundant
    // when using the HttpSecurity.cors() approach with a corsConfigurationSource bean.
}
