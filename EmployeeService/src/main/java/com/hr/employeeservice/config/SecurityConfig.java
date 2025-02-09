package com.hr.employeeservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // configure CSRF
        CsrfTokenRequestAttributeHandler csrfTokenHandler = new CsrfTokenRequestAttributeHandler();
        csrfTokenHandler.setCsrfRequestAttributeName("_csrf");

        http.csrf(csrf -> csrf
                .csrfTokenRequestHandler(csrfTokenHandler) // Set up CSRF token processor
                .ignoringRequestMatchers(new AntPathRequestMatcher("/api/**")) // Ignore certain paths
        );

        http.authorizeHttpRequests(auth -> auth
                .anyRequest().permitAll() // Allow all requests to pass
        );

        return http.build();
    }
}



