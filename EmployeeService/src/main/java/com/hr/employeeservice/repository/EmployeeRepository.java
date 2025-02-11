package com.hr.employeeservice.repository;

import com.hr.employeeservice.domain.Employee;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmployeeRepository extends MongoRepository<Employee, String> {
  Optional<Employee> findByEmail(String email);
  Optional<Employee> findByUserId(String userId);

}
