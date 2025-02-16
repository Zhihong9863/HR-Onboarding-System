package com.hr.applicationservice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwsHeader;
import io.jsonwebtoken.SigningKeyResolverAdapter;

import java.security.Key;

public class CognitoSigningKeyResolver extends SigningKeyResolverAdapter {

    private final CognitoPublicKeyProvider publicKeyProvider;

    public CognitoSigningKeyResolver(CognitoPublicKeyProvider publicKeyProvider) {
        this.publicKeyProvider = publicKeyProvider;
    }

    @Override
    public Key resolveSigningKey(JwsHeader header, Claims claims) {
        String kid = header.getKeyId();
        try {
            return publicKeyProvider.getPublicKey(kid);
        } catch (Exception e) {
            throw new RuntimeException("Unable to retrieve public key for kid: " + kid, e);
        }
    }
}
