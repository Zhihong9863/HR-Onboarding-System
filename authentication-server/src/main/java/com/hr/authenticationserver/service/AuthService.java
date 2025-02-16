package com.hr.authenticationserver.service;

import com.hr.authenticationserver.domain.Role;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.domain.UserRole;
import com.hr.authenticationserver.repository.RoleRepository;
import com.hr.authenticationserver.repository.UserRepository;
import com.hr.authenticationserver.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final CognitoIdentityProviderClient cognitoClient;

    @Value("${aws.cognito.userPoolId}")
    private String userPoolId;

    @Value("${aws.cognito.clientId}")
    private String clientId;

    @Value("${aws.cognito.clientSecret}")
    private String clientSecret;

    /**
     * User registration: First save to MySQL (password field fixed as "null"), then synchronize to Cognito
     */
    public User createUser(String username, String email, String password, String roleName) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        // Create the User entity first, with an empty employeeId initially
        User user = User.builder()
                .username(username)
                .email(email)
                .password("null")
                .build();
        userRepository.save(user);

        // Synchronize to Cognito
        registerUserToCognito(username, email, password);

        // Call AdminGetUser to retrieve Cognito user information and extract sub fields
        AdminGetUserRequest getUserRequest = AdminGetUserRequest.builder()
                .userPoolId(userPoolId)
                .username(username)
                .build();
        AdminGetUserResponse getUserResponse = cognitoClient.adminGetUser(getUserRequest);
        String cognitoSub = getUserResponse.userAttributes().stream()
                .filter(attr -> "sub".equals(attr.name()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cognito user sub not found"))
                .value();

        // Update the employeeId in user to match Cognito sub
        user.setEmployeeId(cognitoSub);
        userRepository.save(user);

        // Assigning roles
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
     * Synchronize user creation using AWS Cognito AdminCreateUser API
     * (using temporary password, users need to change password when logging in for the first time)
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
        cognitoClient.adminCreateUser(createUserRequest);

        AdminSetUserPasswordRequest setUserPasswordRequest = AdminSetUserPasswordRequest.builder()
                .userPoolId(userPoolId)
                .username(username)
                .password(password)
                .permanent(true)
                .build();
        cognitoClient.adminSetUserPassword(setUserPasswordRequest);

        AdminAddUserToGroupRequest addUserToGroupRequest = AdminAddUserToGroupRequest.builder()
                .userPoolId(userPoolId)
                .username(username)
                .groupName("employee")
                .build();
        cognitoClient.adminAddUserToGroup(addUserToGroupRequest);
    }

    /**
     * User login, verify username and password by calling Cognito's initiateAuth interface, and return JWT token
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
