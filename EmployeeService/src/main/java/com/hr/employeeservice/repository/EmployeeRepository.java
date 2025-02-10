package com.hr.employeeservice.repository;

import com.hr.employeeservice.domain.Employee;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface EmployeeRepository extends MongoRepository<Employee, String> {
}
