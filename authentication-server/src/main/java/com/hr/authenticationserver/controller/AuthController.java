package com.hr.authenticationserver.controller;

import com.hr.authenticationserver.domain.RegistrationToken;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.dto.EmployeeRegisterRequest;
import com.hr.authenticationserver.service.AuthService;
import com.hr.authenticationserver.service.RegistrationTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final RegistrationTokenService registrationTokenService;

    /**
     * 用户登录接口，使用 Cognito 进行身份验证
     */
    @PostMapping("/login")
    public String login(@RequestParam String username, @RequestParam String password) {
        return authService.login(username, password);
    }

    /**
     * 员工注册接口 (仅通过有效注册令牌访问)
     * 请求体 JSON 包含： username, email, password, confirmPassword, registrationToken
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
     * 根据用户名查询用户信息接口
     */
    @GetMapping("/user/{username}")
    public User getUser(@PathVariable String username) {
        return authService.findByUsername(username);
    }

    /**
     * 生成注册令牌接口 (由 HR 调用)
     * 请求参数: userId (HR 用户 ID), email (目标员工邮箱)
     */
    @PostMapping("/token/generate")
    public RegistrationToken generateToken(@RequestParam Long userId, @RequestParam String email) {
        return registrationTokenService.createToken(userId, email);
    }

    /**
     * 验证注册令牌接口
     */
    @GetMapping("/token/validate")
    public RegistrationToken validateToken(@RequestParam String token) {
        return registrationTokenService.validateToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired token"));
    }
}
