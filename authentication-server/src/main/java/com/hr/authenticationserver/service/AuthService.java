package com.hr.authenticationserver.service;

import com.hr.authenticationserver.domain.Role;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.domain.UserRole;
import com.hr.authenticationserver.repository.RoleRepository;
import com.hr.authenticationserver.repository.UserRepository;
import com.hr.authenticationserver.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CognitoIdentityProviderClient cognitoClient;

    /**
     * 用户注册
     */
    public User createUser(String username, String email, String password, String roleName) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .username(username)
                .email(email)
                .password(passwordEncoder.encode(password))
                .build();
        userRepository.save(user);

        Role role = roleRepository.findByRoleName(roleName);
        if (role == null) {
            role = Role.builder()
                    .roleName(roleName)
                    .roleDescription("Automatically created role")
                    .build();
            roleRepository.save(role);
        }

        UserRole userRole = UserRole.builder()
                .user(user)
                .role(role)
                .build();
        userRoleRepository.save(userRole);
        user.getUserRoles().add(userRole);

        return user;
    }

    /**
     * 用户登录，使用 Cognito 进行身份验证
     */
    public String login(String username, String password) {

        String clientId = "1buhclshdmuvkctvhrv94snvpk";
        String clientSecret = "1ncmvhtatk8phve0lpl5o8eev6knftgcq7vuusrc02jtem5oi8k1";

        try {
            // 1. 计算 SECRET_HASH
            String secretHash = calculateSecretHash(username, clientId, clientSecret);

            // 2. 构建登录请求，带上 SECRET_HASH
            InitiateAuthRequest authRequest = InitiateAuthRequest.builder()
                    .clientId(clientId)
                    .authFlow(AuthFlowType.USER_PASSWORD_AUTH)
                    .authParameters(Map.of(
                            "USERNAME", username,
                            "PASSWORD", password,
                            "SECRET_HASH", secretHash
                    ))
                    .build();

            // 3. 发送请求给 Cognito
            InitiateAuthResponse authResponse = cognitoClient.initiateAuth(authRequest);

            // 4. 返回 Cognito 颁发的 ID Token（或 Access Token 等）
            return authResponse.authenticationResult().idToken();
        } catch (CognitoIdentityProviderException e) {
            throw new RuntimeException("Login failed: " + e.awsErrorDetails().errorMessage());
        }
    }

    private String calculateSecretHash(String username, String clientId, String clientSecret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(clientSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);

            mac.update(username.getBytes(StandardCharsets.UTF_8));
            byte[] rawHmac = mac.doFinal(clientId.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(rawHmac);
        } catch (Exception e) {
            throw new RuntimeException("Error while calculating SECRET_HASH", e);
        }
    }
    /**
     * 通过用户名查找用户
     */
    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    /**
     * 通过用户名或邮箱查找用户
     */
    public User findByUsernameOrEmail(String identifier) {
        return userRepository.findByUsernameOrEmail(identifier, identifier)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}