package com.hr.applicationservice.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.io.Decoders;

import java.math.BigInteger;
import java.net.URL;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.util.HashMap;
import java.util.Map;

public class CognitoPublicKeyProvider {

    private final String jwksUrl;
    private final Map<String, PublicKey> keyCache = new HashMap<>();

    public CognitoPublicKeyProvider(String jwksUrl) {
        this.jwksUrl = jwksUrl;
    }

    public PublicKey getPublicKey(String kid) throws Exception {

        if (keyCache.containsKey(kid)) {
            return keyCache.get(kid);
        }

        // Retrieve public key from Cognito JWKS endpoint
        ObjectMapper mapper = new ObjectMapper();
        JsonNode jwks = mapper.readTree(new URL(jwksUrl));

        for (JsonNode keyNode : jwks.get("keys")) {
            String currentKid = keyNode.get("kid").asText();

            if (kid.equals(currentKid)) {
                String nStr = keyNode.get("n").asText();
                String eStr = keyNode.get("e").asText();

                // Using BASE64 URL Encoding and Decoding
                BigInteger modulus = new BigInteger(1, Decoders.BASE64URL.decode(nStr));
                BigInteger exponent = new BigInteger(1, Decoders.BASE64URL.decode(eStr));
                RSAPublicKeySpec spec = new RSAPublicKeySpec(modulus, exponent);
                KeyFactory keyFactory = KeyFactory.getInstance("RSA");
                PublicKey publicKey = keyFactory.generatePublic(spec);
                keyCache.put(kid, publicKey);
                return publicKey;
            }
        }
        throw new RuntimeException("Unable to find public key for kid: " + kid);
    }
}
