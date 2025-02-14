package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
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
    return employeeRepository.findByUserId(userId).map(employee -> {
      if (employee.getSsn() != null && employee.getSsn().length() >= 9) {
        employee.setSsn("XXX-XX-" + employee.getSsn().substring(7));
      } else {
        employee.setSsn("XXX-XX-XXXX"); // Default masking if SSN is null
      }
      // Convert MongoDB string arrays into Java objects

      return employee;
    });
  }


  public Employee updateEmployee(String userId, Employee updatedEmployee) {
    Optional<Employee> existingEmployeeOpt = employeeRepository.findByUserId(userId);

    if (existingEmployeeOpt.isPresent()) {
      Employee existingEmployee = existingEmployeeOpt.get();

      // Ensure the `_id` remains unchanged (critical for updating the correct record)
      updatedEmployee.setId(existingEmployee.getId());

      // Update only necessary fields
      existingEmployee.setFirstName(updatedEmployee.getFirstName());
      existingEmployee.setLastName(updatedEmployee.getLastName());
      existingEmployee.setEmail(updatedEmployee.getEmail());
      existingEmployee.setCellPhone(updatedEmployee.getCellPhone());
      existingEmployee.setAlternatePhone(updatedEmployee.getAlternatePhone());

      existingEmployee.setGender(updatedEmployee.getGender());
      existingEmployee.setDob(updatedEmployee.getDob());
      existingEmployee.setProfilePictureUrl(updatedEmployee.getProfilePictureUrl());

      // Update address, contact, visaStatus, and personal documents directly
      existingEmployee.setAddresses(updatedEmployee.getAddresses());
      existingEmployee.setContacts(updatedEmployee.getContacts());
      existingEmployee.setVisaStatuses(updatedEmployee.getVisaStatuses());
      existingEmployee.setPersonalDocuments(updatedEmployee.getPersonalDocuments());

      // Ensure SSN remains unchanged (readonly)
      existingEmployee.setSsn(existingEmployee.getSsn());

      // Save the updated record (ensures update instead of insert)
      return employeeRepository.save(existingEmployee);
    } else {
      throw new RuntimeException("Employee not found with userId: " + userId);
    }
  }



  public List<EmployeeNamePhoneDTO> getRoommates(String houseId){
    return employeeRepository.findRoommatesByHouseId(houseId);
  }

  public Optional<Employee> getEmployeeByUserId(String userId) {
    return employeeRepository.findByUserId(userId);
  }

  public void addDocumentToEmployee(String userId, String fileUrl) {
    Optional<Employee> existingEmployeeOpt = employeeRepository.findByUserId(userId);

    if (existingEmployeeOpt.isPresent()) {
      Employee employee = existingEmployeeOpt.get();

      // Ensure personalDocuments list is initialized
      if (employee.getPersonalDocuments() == null) {
        employee.setPersonalDocuments(new ArrayList<>());
      }

      // Add the file URL to the employee's documents list
      employee.getPersonalDocuments().add(fileUrl);

      employeeRepository.save(employee);
    } else {
      throw new RuntimeException("Employee not found with userId: " + userId);
    }
  }


}
