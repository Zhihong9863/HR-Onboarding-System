package com.hr.applicationservice.security;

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

    // JWKS end point URL，https://cognito-idp.us-east-2.amazonaws.com/{userPoolId}/.well-known/jwks.json
    private final String jwksUrl;

    public JwtAuthenticationFilter(String jwksUrl) {
        this.jwksUrl = jwksUrl;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                CognitoPublicKeyProvider keyProvider = new CognitoPublicKeyProvider(jwksUrl);
                CognitoSigningKeyResolver signingKeyResolver = new CognitoSigningKeyResolver(keyProvider);
                Claims claims = Jwts.parserBuilder()
                        .setSigningKeyResolver(signingKeyResolver)
                        .build()
                        .parseClaimsJws(token)
                        .getBody();
                // Retrieve the username from the token (using "cognito: username" as an example)
                String username = claims.get("cognito:username", String.class);
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(username, null, Collections.emptyList());
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (Exception e) {
                // When Token verification fails, clear the context and log it
                SecurityContextHolder.clearContext();
            }
        }
        filterChain.doFilter(request, response);
    }
}
