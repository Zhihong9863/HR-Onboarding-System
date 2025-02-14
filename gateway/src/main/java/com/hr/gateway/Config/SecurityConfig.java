package com.hr.gateway.Config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Bean
    public SecurityWebFilterChain securityFilterChain(ServerHttpSecurity http) {
        return http
                .csrf(csrf -> csrf.disable())  // Disable CSRF for Gateway
                .authorizeExchange(auth -> auth
                        .pathMatchers("/houses/**").permitAll()  // Allow unauthenticated access
                        .pathMatchers("/employees/**").permitAll()
                        .anyExchange().authenticated()
                )
                .cors(cors -> cors.disable())
                .build();
    }
}