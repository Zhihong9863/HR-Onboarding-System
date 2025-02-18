package com.hr.authenticationserver.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.authenticationserver.domain.RegistrationToken;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.dto.EmployeeRegisterRequest;
import com.hr.authenticationserver.dto.LoginRequest;
import com.hr.authenticationserver.service.AuthService;
import com.hr.authenticationserver.service.RegistrationTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private AuthService authService;

    @Mock
    private RegistrationTokenService registrationTokenService;

    @InjectMocks
    private AuthController authController;

    private User sampleUser;
    private RegistrationToken sampleToken;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController).build();

        sampleUser = User.builder()
                .id(1L)
                .username("john.doe")
                .email("john.doe@example.com")
                .password("null")
                .build();

        sampleToken = RegistrationToken.builder()
                .id(1L)
                .token("sample-token")
                .email("john.doe@example.com")
                .expirationDate(LocalDateTime.now().plusHours(3))
                .createdBy(sampleUser)
                .build();
    }

    @Test
    void testLogin_success() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("john.doe");
        loginRequest.setPassword("password123");

        Mockito.when(authService.login("john.doe", "password123"))
                .thenReturn("jwt-token-string");

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(content().string("jwt-token-string"));

        Mockito.verify(authService).login("john.doe", "password123");
    }

    @Test
    void testRegister_success() throws Exception {
        EmployeeRegisterRequest registerRequest = new EmployeeRegisterRequest();
        registerRequest.setUsername("john.doe");
        registerRequest.setEmail("john.doe@example.com");
        registerRequest.setPassword("password123");
        registerRequest.setConfirmPassword("password123");
        registerRequest.setRegistrationToken("sample-token");

        Mockito.when(registrationTokenService.validateToken("sample-token"))
                .thenReturn(Optional.of(sampleToken));

        Mockito.when(authService.createUser("john.doe", "john.doe@example.com", "password123", "ROLE_EMPLOYEE"))
                .thenReturn(sampleUser);

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("john.doe"))
                .andExpect(jsonPath("$.email").value("john.doe@example.com"));

        Mockito.verify(registrationTokenService).validateToken("sample-token");
        Mockito.verify(authService).createUser("john.doe", "john.doe@example.com", "password123", "ROLE_EMPLOYEE");
    }

    @Test
    void testGetUser_success() throws Exception {

        Mockito.when(authService.findByUsernameOrEmail("john.doe"))
                .thenReturn(sampleUser);

        mockMvc.perform(get("/auth/user/john.doe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("john.doe"));

        Mockito.verify(authService).findByUsernameOrEmail("john.doe");
    }

    @Test
    void testGenerateToken_success() throws Exception {

        Mockito.when(registrationTokenService.createToken("john.doe", "john.doe@example.com"))
                .thenReturn(sampleToken);

        mockMvc.perform(post("/auth/token/generate")
                        .param("userName", "john.doe")
                        .param("email", "john.doe@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("sample-token"));

        Mockito.verify(registrationTokenService).createToken("john.doe", "john.doe@example.com");
    }

    @Test
    void testValidateToken_success() throws Exception {

        Mockito.when(registrationTokenService.validateToken("sample-token"))
                .thenReturn(Optional.of(sampleToken));

        mockMvc.perform(get("/auth/token/validate")
                        .param("token", "sample-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("sample-token"));

        Mockito.verify(registrationTokenService).validateToken("sample-token");
    }

    @Test
    void testSendRejectionEmail_success() throws Exception {

        Mockito.doNothing().when(registrationTokenService)
                .sendRejectionEmail(eq("Subject"), eq("john.doe@example.com"), eq("Some reason"));

        mockMvc.perform(post("/auth/sendRejection")
                        .param("subject", "Subject")
                        .param("email", "john.doe@example.com")
                        .param("Reason", "Some reason"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Rejection email sent successfully")));

        Mockito.verify(registrationTokenService)
                .sendRejectionEmail("Subject", "john.doe@example.com", "Some reason");
    }
}
