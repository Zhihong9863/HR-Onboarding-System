package com.hr.authenticationserver.domain;

import lombok.*;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(exclude = {"userRoles"})
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Store the unique user identifier (sub) returned by Cognito and ensure consistency with the frontend
    @Column(name = "employee_id", unique = true)
    private String employeeId;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    // The password is actually stored in Cognito, where it is fixed as' null '
    @Column(nullable = false)
    private String password;

    @Builder.Default
    private Boolean activeFlag = true;

    @Builder.Default
    private LocalDateTime createDate = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime lastModificationDate = LocalDateTime.now();

    @Builder.Default
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<UserRole> userRoles = new HashSet<>();

    public void addRole(Role role) {
        UserRole userRole = UserRole.builder().user(this).role(role).build();
        this.userRoles.add(userRole);
    }
}
