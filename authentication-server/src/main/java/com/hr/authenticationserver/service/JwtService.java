package com.hr.authenticationserver.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Service;
import java.util.Base64;

@Service
public class JwtService {

    private static final String COGNITO_PUBLIC_KEY = "your-cognito-public-key"; // Replace with the public key

    public Claims validateToken(String token) {
        return Jwts.parser()
                .setSigningKey(Base64.getDecoder().decode(COGNITO_PUBLIC_KEY))
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String getUsernameFromToken(String token) {
        Claims claims = validateToken(token);
        return claims.get("username", String.class);
    }
}
