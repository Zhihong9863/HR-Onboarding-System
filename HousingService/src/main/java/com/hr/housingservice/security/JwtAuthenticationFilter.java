package com.hr.housingservice.security;

import com.hr.housingservice.security.CognitoPublicKeyProvider;
import com.hr.housingservice.security.CognitoSigningKeyResolver;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    // JWKS end point URL, e.g.: https://cognito-idp.us-east-2.amazonaws.com/{userPoolId}/.well-known/jwks.json
    private final String jwksUrl;

    public JwtAuthenticationFilter(String jwksUrl) {
        this.jwksUrl = jwksUrl;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        if (requestURI.startsWith("/swagger-ui") || requestURI.startsWith("/v3/api-docs")) {
            filterChain.doFilter(request, response);
            return;
        }

        // If it is an OPTIONS request, release directly
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                // 1. Dynamically obtain public key based on Cognito JWKS URL
                CognitoPublicKeyProvider keyProvider = new CognitoPublicKeyProvider(jwksUrl);
                CognitoSigningKeyResolver signingKeyResolver = new CognitoSigningKeyResolver(keyProvider);

                // 2. Analyze and validate JWT
                Claims claims = Jwts.parserBuilder()
                        .setSigningKeyResolver(signingKeyResolver)
                        .build()
                        .parseClaimsJws(token)
                        .getBody();

                // 3. Retrieve username from Token (example using "cognito: username")
                String username = claims.get("cognito:username", String.class);

                // 4. Store authentication information in the Security Context
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(username, null, Collections.emptyList());
                SecurityContextHolder.getContext().setAuthentication(auth);

            } catch (Exception e) {
                // Token verification failed, clear context
                SecurityContextHolder.clearContext();
            }
        }

        // Continue to execute subsequent filters
        filterChain.doFilter(request, response);
    }
}
