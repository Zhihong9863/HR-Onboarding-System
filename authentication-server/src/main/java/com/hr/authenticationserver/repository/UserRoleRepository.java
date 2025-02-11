package com.hr.authenticationserver.repository;

import com.hr.authenticationserver.domain.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRoleRepository extends JpaRepository<UserRole, Long> {
    // Add custom query methods if needed (e.g., find roles by user ID)
}
