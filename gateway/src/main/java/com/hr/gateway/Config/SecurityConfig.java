package com.hr.gateway.Config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

/**
 * 网关基于 Spring WebFlux Security 的配置
 */
@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        return http
                .csrf(csrf -> csrf.disable())
                .authorizeExchange(exchanges -> exchanges
                        // 放行 swagger-ui 和 api-docs 等
                        .pathMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        // 其他请求全部放行（你可以根据实际需要调整）
                        .anyExchange().permitAll()
                )
                .build();
    }
}
