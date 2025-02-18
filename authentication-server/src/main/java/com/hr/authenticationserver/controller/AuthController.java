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

    @PostMapping("/login")
    public String login(@RequestBody LoginRequest loginRequest) {
        return authService.login(loginRequest.getUsername(), loginRequest.getPassword());
    }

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

    @GetMapping("/user/{username}")
    public User getUser(@PathVariable String username) {
        return authService.findByUsernameOrEmail(username);
    }

    @PostMapping("/token/generate")
    public RegistrationToken generateToken(@RequestParam String userName, @RequestParam String email) {
        return registrationTokenService.createToken(userName, email);
    }

    @GetMapping("/token/validate")
    public RegistrationToken validateToken(@RequestParam String token) {
        return registrationTokenService.validateToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired token"));
    }
    @PostMapping("/sendRejection")
    public String sendRejectionEmail(@RequestParam String subject,@RequestParam String email, @RequestParam String Reason) {
        registrationTokenService.sendRejectionEmail(subject,email, Reason);
        System.out.println("Email sent");
        return "Rejection email sent successfully";
    }
}
