package com.hr.employeeservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        // 1. Disable CSRF protection for/files/* *
        http.csrf(csrf -> csrf
                .ignoringRequestMatchers("/files/**", "/employees/**")
        );

        // 2. Release/files/* * and set other requests as release as well
        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/files/**", "/employees/**").permitAll()
                .anyRequest().permitAll()
        );

        // If no authentication mechanism is currently required, httpBasic/formLogin can be disabled
        // To easily enable HTTP Basic, we can add:
        //   .httpBasic(Customizer.withDefaults())
        // To enable form login, we can add:
        //   .formLogin(Customizer.withDefaults())

        // 3. return SecurityFilterChain
        return http.build();
    }
}
