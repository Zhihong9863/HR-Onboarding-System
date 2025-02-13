package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {
  @Autowired
  private EmployeeRepository employeeRepository;

  public Optional<Employee> getEmployeeByEmail(String email) {
    return employeeRepository.findByEmail(email);
  }

  public Optional<Employee> getFirstEmployee() {
    return employeeRepository.findAll().stream().findFirst(); // Temporary logic for testing
  }
  public Optional<Employee> getEmployeeById(String userId) {
    return employeeRepository.findByUserId(userId);
  }

  public List<EmployeeNamePhoneDTO> getRoommates(String houseId){
    return employeeRepository.findRoommatesByHouseId(houseId);
  }

  public Optional<Employee> getEmployeeByUserId(String userId) {
    return employeeRepository.findByUserId(userId);
  }

}
