package com.hr.employeeservice.config;

import com.hr.employeeservice.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
// import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Value("${cloud.aws.cognito.jwksUrl}")
    private String jwksUrl;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        return http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> {

                    // Allow all OPTIONS requests (handle browser pre check)
                    auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll();

                    // Allow unconditional access to/employees and their sub paths (for testing purposes)
                    auth.requestMatchers("/employees", "/employees/**").permitAll();

                    // Only other paths require authentication
                    auth.anyRequest().authenticated();
                })

                 .addFilterBefore(new JwtAuthenticationFilter(jwksUrl), UsernamePasswordAuthenticationFilter.class)

                .build();
    }
}
