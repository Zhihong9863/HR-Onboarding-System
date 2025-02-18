package com.hr.emailservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // 如果你不需要 CSRF 保护，可以禁用
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(authorize -> authorize
                        // 使用 requestMatchers 代替 antMatchers
                        .requestMatchers("/email/**").permitAll()
                        .anyRequest().authenticated()
                );
        return http.build();
    }
}