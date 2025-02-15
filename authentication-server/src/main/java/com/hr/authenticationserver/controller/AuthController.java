package com.hr.authenticationserver.controller;

import com.hr.authenticationserver.domain.RegistrationToken;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.dto.EmployeeRegisterRequest;
import com.hr.authenticationserver.dto.LoginRequest;
import com.hr.authenticationserver.service.AuthService;
import com.hr.authenticationserver.service.RegistrationTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;
    private final RegistrationTokenService registrationTokenService;

    /**
     * Enable OAuth2 Resource Server support to validate JWT from Cognito
     */
    @PostMapping("/login")
    public String login(@RequestBody LoginRequest loginRequest) {
        return authService.login(loginRequest.getUsername(), loginRequest.getPassword());
    }

    /**
     * Employee registration interface (accessed only through valid registration tokens)
     */
    @PostMapping("/register")
    public User registerEmployee(@RequestBody EmployeeRegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }
        RegistrationToken tokenEntity = registrationTokenService.validateToken(request.getRegistrationToken())
                .orElseThrow(() -> new RuntimeException("Invalid or expired registration token"));
        if (!tokenEntity.getEmail().equalsIgnoreCase(request.getEmail())) {
            throw new RuntimeException("Email does not match the registration token");
        }
        return authService.createUser(request.getUsername(), request.getEmail(), request.getPassword(), "ROLE_EMPLOYEE");
    }

    /**
     * Query user information interface based on username
     */
    @GetMapping("/user/{username}")
    public User getUser(@PathVariable String username) {
        return authService.findByUsernameOrEmail(username);
    }

    /**
     * Generate registration token interface (called by HR)
     */
    @PostMapping("/token/generate")
    public RegistrationToken generateToken(@RequestParam Long userId, @RequestParam String email) {
        return registrationTokenService.createToken(userId, email);
    }

    /**
     * Verify the registration token interface
     */
    @GetMapping("/token/validate")
    public RegistrationToken validateToken(@RequestParam String token) {
        return registrationTokenService.validateToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired token"));
    }
}
