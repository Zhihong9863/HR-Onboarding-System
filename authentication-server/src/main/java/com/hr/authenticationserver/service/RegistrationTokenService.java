package com.hr.authenticationserver.service;

import com.hr.authenticationserver.domain.RegistrationToken;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.repository.RegistrationTokenRepository;
import com.hr.authenticationserver.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RegistrationTokenService {

    private final RegistrationTokenRepository registrationTokenRepository;
    private final UserRepository userRepository;

    /**
     * Generate a registration token for the specified user, with a default validity period of 3 hours
     * When generating tokens, HR needs to specify the email address of the target employee
     */
    public RegistrationToken createToken(Long userId, String targetEmail) {
        String token = UUID.randomUUID().toString();
        LocalDateTime expirationDate = LocalDateTime.now().plusHours(3);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        RegistrationToken registrationToken = RegistrationToken.builder()
                .token(token)
                .expirationDate(expirationDate)
                .createdBy(user)
                .email(targetEmail)
                .build();
        return registrationTokenRepository.save(registrationToken);
    }

    public Optional<RegistrationToken> validateToken(String token) {
        Optional<RegistrationToken> regTokenOpt = registrationTokenRepository.findByToken(token);
        if (regTokenOpt.isPresent()) {
            RegistrationToken regToken = regTokenOpt.get();
            if (regToken.getExpirationDate().isAfter(LocalDateTime.now())) {
                return Optional.of(regToken);
            }
        }
        return Optional.empty();
    }

    public void removeExpiredTokens() {
        registrationTokenRepository.deleteByExpirationDateBefore(LocalDateTime.now());
    }
}
