package com.hr.authenticationserver.service;

import com.hr.authenticationserver.domain.Role;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.domain.UserRole;
import com.hr.authenticationserver.repository.RoleRepository;
import com.hr.authenticationserver.repository.UserRepository;
import com.hr.authenticationserver.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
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

    // Cognito 参数（建议通过配置文件注入，以下硬编码仅作示例）
    @Value("${aws.cognito.userPoolId}")
    private String userPoolId;

    @Value("${aws.cognito.clientId}")
    private String clientId;

    @Value("${aws.cognito.clientSecret}")
    private String clientSecret;

    /**
     * 用户注册：保存到 MySQL（密码字段存固定值）并同步到 Cognito
     */
    public User createUser(String username, String email, String password, String roleName) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        // 将密码字段设置为 "CognitoManaged"，因为实际密码存储在 Cognito 中
        User user = User.builder()
                .username(username)
                .email(email)
                .password("CognitoManaged")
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

        // 同步到 AWS Cognito
        registerUserToCognito(username, email, password);

        return user;
    }

    /**
     * 使用 AWS Cognito AdminCreateUser API 同步创建用户
     * 这里使用临时密码，用户首次登录时 Cognito 要求修改密码
     */
    public void registerUserToCognito(String username, String email, String password) {
        AdminCreateUserRequest createUserRequest = AdminCreateUserRequest.builder()
                .userPoolId(userPoolId)
                .username(username)
                .temporaryPassword(password)
                .userAttributes(
                        AttributeType.builder().name("email").value(email).build(),
                        AttributeType.builder().name("email_verified").value("true").build()
                )
                .messageAction("SUPPRESS")
                .build();

        AdminCreateUserResponse response = cognitoClient.adminCreateUser(createUserRequest);
        // 可以在此记录日志或进行后续处理
    }

    /**
     * 用户登录，调用 Cognito 的 initiateAuth 接口验证用户名和密码，返回 JWT token
     */
    public String login(String username, String password) {
        try {
            String secretHash = calculateSecretHash(username, clientId, clientSecret);

            InitiateAuthRequest authRequest = InitiateAuthRequest.builder()
                    .clientId(clientId)
                    .authFlow(AuthFlowType.USER_PASSWORD_AUTH)
                    .authParameters(Map.of(
                            "USERNAME", username,
                            "PASSWORD", password,
                            "SECRET_HASH", secretHash
                    ))
                    .build();

            InitiateAuthResponse authResponse = cognitoClient.initiateAuth(authRequest);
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

    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public User findByUsernameOrEmail(String identifier) {
        return userRepository.findByUsernameOrEmail(identifier, identifier)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
