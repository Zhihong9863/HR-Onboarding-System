package com.hr.housingservice.Config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // Disable CSRF for API access
                .authorizeHttpRequests(authz -> authz
                        // Allow Swagger UI and API docs without authentication
                        .requestMatchers(
                                "/swagger-ui/**",        // Swagger UI
                                "/swagger-ui.html",      // Swagger UI HTML page
                                "/v3/api-docs/**",       // OpenAPI JSON docs
                                "/v3/api-docs",         // OpenAPI base endpoint
                                "/webjars/**",// Required for Swagger UI assets
                                "/house/facilityreport"
                        ).permitAll()

                        // Allow unauthenticated GET requests to /api/**
                        .requestMatchers(HttpMethod.GET, "/api/**").permitAll()

                        // Require authentication for POST requests to /api/**
                        .requestMatchers(HttpMethod.POST, "/api/**").authenticated()
                        .anyRequest().authenticated()
                )
                // Enable Basic Authentication
                .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}
