package com.hr.authenticationserver.repository;

import com.hr.authenticationserver.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find a user by username
    Optional<User> findByUsername(String username);

    // Find a user by email
    Optional<User> findByEmail(String email);

    // Find a user by username or email (useful for login)
    Optional<User> findByUsernameOrEmail(String username, String email);
}
