package com.hr.authenticationserver.repository;

import com.hr.authenticationserver.domain.RegistrationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

public interface RegistrationTokenRepository extends JpaRepository<RegistrationToken, Long> {

    // Search for tokens based on the token string
    Optional<RegistrationToken> findByToken(String token);

    // Find all expired tokens (expiration date before the current time)
    List<RegistrationToken> findByExpirationDateBefore(LocalDateTime now);

    // Delete all expired tokens
    void deleteByExpirationDateBefore(LocalDateTime now);
}
