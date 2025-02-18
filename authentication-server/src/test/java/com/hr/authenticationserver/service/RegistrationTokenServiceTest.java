package com.hr.authenticationserver.service;

import com.hr.authenticationserver.domain.RegistrationToken;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.dto.RegistrationEmailMessage;
import com.hr.authenticationserver.messaging.EmailNotificationPublisher;
import com.hr.authenticationserver.repository.RegistrationTokenRepository;
import com.hr.authenticationserver.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;

@ExtendWith(MockitoExtension.class)
class RegistrationTokenServiceTest {

    @Mock
    private RegistrationTokenRepository registrationTokenRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private EmailNotificationPublisher emailNotificationPublisher;

    @InjectMocks
    private RegistrationTokenService registrationTokenService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .username("john.doe")
                .email("john.doe@example.com")
                .build();
    }

    @Test
    void testCreateToken_success() {

        Mockito.when(userRepository.findByUsername("john.doe"))
                .thenReturn(Optional.of(sampleUser));

        ArgumentCaptor<RegistrationToken> tokenCaptor = ArgumentCaptor.forClass(RegistrationToken.class);
        Mockito.when(registrationTokenRepository.save(tokenCaptor.capture()))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RegistrationToken token = registrationTokenService.createToken("john.doe", "john.doe@example.com");

        assertNotNull(token);
        assertNotNull(token.getToken());
        assertEquals("john.doe@example.com", token.getEmail());
        assertTrue(token.getExpirationDate().isAfter(LocalDateTime.now()));

        ArgumentCaptor<RegistrationEmailMessage> msgCaptor = ArgumentCaptor.forClass(RegistrationEmailMessage.class);
        Mockito.verify(emailNotificationPublisher).publishRegistrationEmail(msgCaptor.capture());
        RegistrationEmailMessage sentMsg = msgCaptor.getValue();
        assertEquals("john.doe@example.com", sentMsg.getTo());
        assertEquals(token.getToken(), sentMsg.getToken());
        assertNotNull(sentMsg.getRegistrationLink());
    }

    @Test
    void testValidateToken_success() {
        RegistrationToken token = RegistrationToken.builder()
                .id(1L)
                .token("sample-token")
                .expirationDate(LocalDateTime.now().plusHours(2))
                .createdBy(sampleUser)
                .email("john.doe@example.com")
                .build();
        Mockito.when(registrationTokenRepository.findByToken("sample-token"))
                .thenReturn(Optional.of(token));

        Optional<RegistrationToken> result = registrationTokenService.validateToken("sample-token");
        assertTrue(result.isPresent());
        assertEquals("sample-token", result.get().getToken());
    }

    @Test
    void testValidateToken_expired() {
        RegistrationToken token = RegistrationToken.builder()
                .id(1L)
                .token("sample-token")
                .expirationDate(LocalDateTime.now().minusHours(1))
                .createdBy(sampleUser)
                .email("john.doe@example.com")
                .build();
        Mockito.when(registrationTokenRepository.findByToken("sample-token"))
                .thenReturn(Optional.of(token));

        Optional<RegistrationToken> result = registrationTokenService.validateToken("sample-token");
        assertFalse(result.isPresent());
    }
}
