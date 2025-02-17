package com.hr.applicationservice.config;

import com.hr.applicationservice.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Value("${cloud.aws.cognito.jwksUrl}")
    private String jwksUrl;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 1. Disable CSRF
                .csrf(csrf -> csrf.disable())

                // 2. Enable CORS
                .cors(Customizer.withDefaults())

                // 3. Configure request authorization
                .authorizeHttpRequests(auth -> {
                    // Allow all OPTIONS requests (pre check)
                    auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll();
                    auth.requestMatchers(
                            "/applications", "/applications/**",
                                    "/documents", "/documents/**",
                                    "/swagger-ui/**", "/v3/api-docs/**")
                            .permitAll();

                    // Other paths require authentication
                    auth.anyRequest().authenticated();
                })

                // 4. Add JWT filter
                .addFilterBefore(new JwtAuthenticationFilter(jwksUrl), UsernamePasswordAuthenticationFilter.class)

                .build();
    }
}
