package com.hr.authenticationserver.domain;

import lombok.*;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "registration_token")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(exclude = {"createdBy"})
public class RegistrationToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String token;  // Generated token (e.g., UUID)

    @Column(nullable = false)
    private String email;  // Email for registering a new employee

    @Column(nullable = false)
    private LocalDateTime expirationDate;  // Expiration date

    // HR user (token creator), ignored upon return to prevent circular references
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "create_by", nullable = false)
    @JsonIgnore
    private User createdBy;

    @Builder.Default
    private LocalDateTime createDate = LocalDateTime.now();

    @Builder.Default
    private Boolean activeFlag = true;
}
