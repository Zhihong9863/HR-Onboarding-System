package com.hr.employeeservice.repository;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EmployeeRepository extends MongoRepository<Employee, String> {
  Optional<Employee> findByEmail(String email);

  // Use UUID type query to match the userId in the domain
  Optional<Employee> findByUserId(UUID userId);

  List<Employee> findEmployeesByHouseId(String houseId);
}
