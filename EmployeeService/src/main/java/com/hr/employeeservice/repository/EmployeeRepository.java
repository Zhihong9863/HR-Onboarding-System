package com.hr.employeeservice.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.hr.employeeservice.domain.Employee;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends MongoRepository<Employee, String> {

  Optional<Employee> findByEmail(String email);

  Optional<Employee> findByEmployeeId(String employeeId);

  List<Employee> findEmployeesByHouseId(String houseId);

  List<Employee> findByHouseIdIn(List<String> houseIds);

  List<Employee> findByEmployeeIdIn(List<String> employeeIds);
  List<Employee> findByVisaStatusesContaining(String visaType);

}
