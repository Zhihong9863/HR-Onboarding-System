package com.hr.authenticationserver.repository;

import com.hr.authenticationserver.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {

    // Find a role by its name
    Role findByRoleName(String roleName);
}
