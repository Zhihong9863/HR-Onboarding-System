package com.hr.gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.core.Ordered;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * 全局过滤器，用于在网关层做 JWT 验证
 */
@Component
public class JwtAuthGlobalFilter implements GlobalFilter, Ordered {

    @Value("${spring.cloud.aws.cognito.jwksUrl}")
    private String jwksUrl;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        // 1. 获取请求方法
        HttpMethod httpMethod = exchange.getRequest().getMethod();
        if (httpMethod != null && httpMethod.equals(HttpMethod.OPTIONS)) {
            // OPTIONS 请求直接放行
            return chain.filter(exchange);
        }

        // 2. 获取请求路径
        String path = exchange.getRequest().getURI().getPath();
        // 如果是 /swagger-ui 或 /v3/api-docs 之类，也放行
        if (path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs")) {
            return chain.filter(exchange);
        }

        // 3. 从 Header 中获取 Authorization
        String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                // 验证 JWT
                Claims claims = verifyToken(token);
                // 如果需要，可以把 username/roles 放进 header，后端微服务可读取
                String username = claims.get("cognito:username", String.class);

                // 将 username 注入到请求头，转发给后端
                exchange = exchange.mutate().request(r -> r
                        .header("X-User-Name", username != null ? username : "")
                ).build();

                // 继续后续过滤器
                return chain.filter(exchange);

            } catch (Exception e) {
                // JWT 验证失败
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            }
        }

        // 如果没有 Bearer Token，或者不是 Bearer 开头，也返回 401
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return exchange.getResponse().setComplete();
    }

    /**
     * 使用 CognitoPublicKeyProvider + CognitoSigningKeyResolver 验证 Token
     */
    private Claims verifyToken(String token) throws Exception {
        CognitoPublicKeyProvider keyProvider = new CognitoPublicKeyProvider(jwksUrl);
        CognitoSigningKeyResolver signingKeyResolver = new CognitoSigningKeyResolver(keyProvider);

        return Jwts.parserBuilder()
                .setSigningKeyResolver(signingKeyResolver)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    /**
     * 设置过滤器执行顺序（越小越早执行）
     */
    @Override
    public int getOrder() {
        return -1;
    }
}
