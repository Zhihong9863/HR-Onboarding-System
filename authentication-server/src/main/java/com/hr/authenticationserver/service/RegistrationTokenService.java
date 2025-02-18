//package com.hr.authenticationserver.service;
//
//import com.hr.authenticationserver.domain.RegistrationToken;
//import com.hr.authenticationserver.domain.User;
//import com.hr.authenticationserver.repository.RegistrationTokenRepository;
//import com.hr.authenticationserver.repository.UserRepository;
//import lombok.RequiredArgsConstructor;
//import org.springframework.stereotype.Service;
//import java.time.LocalDateTime;
//import java.util.Optional;
//import java.util.UUID;
//
//@Service
//@RequiredArgsConstructor
//public class RegistrationTokenService {
//
//    private final RegistrationTokenRepository registrationTokenRepository;
//    private final UserRepository userRepository;
//
//    /**
//     * Generate a registration token for the specified user, with a default validity period of 3 hours.
//     * HR (via email_service) will send this token in an email.
//     */
//    public RegistrationToken createToken(Long userId, String targetEmail) {
//        String token = UUID.randomUUID().toString();
//        LocalDateTime expirationDate = LocalDateTime.now().plusHours(3);
//
//        User user = userRepository.findById(userId)
//                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
//
//        RegistrationToken registrationToken = RegistrationToken.builder()
//                .token(token)
//                .expirationDate(expirationDate)
//                .createdBy(user)
//                .email(targetEmail)
//                .build();
//        return registrationTokenRepository.save(registrationToken);
//    }
//
//    public Optional<RegistrationToken> validateToken(String token) {
//        Optional<RegistrationToken> regTokenOpt = registrationTokenRepository.findByToken(token);
//        if (regTokenOpt.isPresent()) {
//            RegistrationToken regToken = regTokenOpt.get();
//            if (regToken.getExpirationDate().isAfter(LocalDateTime.now())) {
//                return Optional.of(regToken);
//            }
//        }
//        return Optional.empty();
//    }
//
//    public void removeExpiredTokens() {
//        registrationTokenRepository.deleteByExpirationDateBefore(LocalDateTime.now());
//    }
//}

package com.hr.authenticationserver.service;

import com.hr.authenticationserver.domain.RegistrationToken;
import com.hr.authenticationserver.domain.User;
import com.hr.authenticationserver.dto.RejectionEmailMessage;
import com.hr.authenticationserver.repository.RegistrationTokenRepository;
import com.hr.authenticationserver.repository.UserRepository;
import com.hr.authenticationserver.messaging.EmailNotificationPublisher;
import com.hr.authenticationserver.dto.RegistrationEmailMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RegistrationTokenService {

    private final RegistrationTokenRepository registrationTokenRepository;
    private final UserRepository userRepository;
    private final EmailNotificationPublisher emailNotificationPublisher;

    @Value("${registration.link.baseurl}")
    private String registrationLinkBaseUrl;

    /**
     * Generate a registration token for the specified user, with a default validity period of 3 hours.
     * HR (via email_service) will send this token in an email.
     */
    public RegistrationToken createToken(String userName, String targetEmail) {
        String token = UUID.randomUUID().toString();
        LocalDateTime expirationDate = LocalDateTime.now().plusHours(3);

        User user = userRepository.findByUsername(userName)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + userName));

        RegistrationToken registrationToken = RegistrationToken.builder()
                .token(token)
                .expirationDate(expirationDate)
                .createdBy(user)
                .email(targetEmail)
                .build();
        RegistrationToken savedToken = registrationTokenRepository.save(registrationToken);

        // Post an email and send a message to RabbitMQ
        RegistrationEmailMessage msg = new RegistrationEmailMessage();
        msg.setTo(targetEmail);
        msg.setToken(token);
        msg.setExpirationDate(expirationDate);
        msg.setRegistrationLink(registrationLinkBaseUrl + "?token=" + token);
        emailNotificationPublisher.publishRegistrationEmail(msg);

        return savedToken;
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
    public void sendRejectionEmail(String targetEmail, String reason) {
        RejectionEmailMessage msg = new RejectionEmailMessage();
        msg.setTo(targetEmail);
        msg.setSubject("Registration Request Rejected");
        msg.setBody("Dear user,\n\nYour registration request has been rejected. Reason: " + reason + "\n\nPlease contact support for further details.");
        emailNotificationPublisher.publishRejectionEmail(msg);
    }

    public void removeExpiredTokens() {
        registrationTokenRepository.deleteByExpirationDateBefore(LocalDateTime.now());
    }
}
