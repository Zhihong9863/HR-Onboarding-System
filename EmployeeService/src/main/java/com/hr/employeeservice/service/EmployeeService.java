package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.*;

import java.util.UUID;

@Service
public class EmployeeService {

  @Autowired
  private EmployeeRepository employeeRepository;

  @Autowired
  private S3Service s3Service;

  /**
   * Check employees' email addresses
   */
  public Optional<Employee> getEmployeeByEmail(String email) {
    return employeeRepository.findByEmail(email);
  }

  /**
   * Get the first employee
   */
  public Optional<Employee> getFirstEmployee() {
    return employeeRepository.findAll().stream().findFirst();
  }

  /**
   * Query employees based on the sub (string) in JWT,
   * Due to the fact that the userId stored in MongoDB is of UUID type, it needs to be converted
   */
  public Optional<Employee> getEmployeeById(String userIdStr) {
    try {
      UUID userId = UUID.fromString(userIdStr);
      return employeeRepository.findByUserId(userId).map(employee -> {
        // Desensitization treatment SSN (example)
        if (employee.getSsn() != null && employee.getSsn().length() >= 9) {
          employee.setSsn("XXX-XX-" + employee.getSsn().substring(7));
        } else {
          employee.setSsn("XXX-XX-XXXX");
        }
        return employee;
      });
    } catch (IllegalArgumentException e) {
      // UserIdStr is not a valid UUID string
      return Optional.empty();
    }
  }

  /**
   * If this userId does not exist in the database, create an empty shell Employee
   * If it already exists, return directly.
   */
  public Employee initEmployee(String userIdStr) {
    UUID userId = UUID.fromString(userIdStr);
    Optional<Employee> existingEmployeeOpt = employeeRepository.findByUserId(userId);
    if (existingEmployeeOpt.isPresent()) {
      return existingEmployeeOpt.get();
    } else {
      // 不存在 -> 创建一条新纪录 (仅含 userId)
      Employee newEmp = new Employee();
      newEmp.setUserId(userId);
      return employeeRepository.save(newEmp);
    }
  }

  /**
   * Update all fields of Employee
   */
  public Employee updateEmployee(String userIdStr, Employee updatedEmployee) {
    UUID userId = UUID.fromString(userIdStr);
    Optional<Employee> existingEmployeeOpt = employeeRepository.findByUserId(userId);
    if (existingEmployeeOpt.isPresent()) {
      Employee existingEmployee = existingEmployeeOpt.get();

      // Keep the original MongoDB id
      updatedEmployee.setId(existingEmployee.getId());

      // Update item by item
      existingEmployee.setFirstName(updatedEmployee.getFirstName());
      existingEmployee.setLastName(updatedEmployee.getLastName());
      existingEmployee.setPreferredName(updatedEmployee.getPreferredName());
      existingEmployee.setEmail(updatedEmployee.getEmail());
      existingEmployee.setCellPhone(updatedEmployee.getCellPhone());
      existingEmployee.setAlternatePhone(updatedEmployee.getAlternatePhone());
      existingEmployee.setGender(updatedEmployee.getGender());
      existingEmployee.setSsn(updatedEmployee.getSsn());
      existingEmployee.setDob(updatedEmployee.getDob());
      existingEmployee.setHouseId(updatedEmployee.getHouseId());
      existingEmployee.setDriverLicense(updatedEmployee.getDriverLicense());
      existingEmployee.setDriverLicenseExpiration(updatedEmployee.getDriverLicenseExpiration());
      existingEmployee.setStartDate(updatedEmployee.getStartDate());
      existingEmployee.setEndDate(updatedEmployee.getEndDate());

      existingEmployee.setContacts(updatedEmployee.getContacts());
      existingEmployee.setAddresses(updatedEmployee.getAddresses());
      existingEmployee.setVisaStatuses(updatedEmployee.getVisaStatuses());
      existingEmployee.setPersonalDocuments(updatedEmployee.getPersonalDocuments());

      existingEmployee.setProfilePictureUrl(updatedEmployee.getProfilePictureUrl());

      return employeeRepository.save(existingEmployee);
    } else {
      throw new RuntimeException("Employee not found with userId: " + userIdStr);
    }
  }

  /**
   * Upload files (such as driver's license, etc.) and add the pre signed URL to personal documents
   */
  public String uploadDocument(String userIdStr, MultipartFile file) throws IOException {
    UUID userId = UUID.fromString(userIdStr);
    Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Employee not found with userId: " + userIdStr));

    // Prioritize using employees' emails as S3 folder names
    String email = employee.getEmail();
    if (email == null || email.isEmpty()) {
      // f email is not filled in, return with userId
      email = userIdStr;
    }

    // Call S3Service to upload (using email as the path)
    String presignedUrl = s3Service.uploadFile(email, file);

    // Add file link to personal documents
    if (employee.getPersonalDocuments() == null) {
      employee.setPersonalDocuments(new ArrayList<>());
    }
    employee.getPersonalDocuments().add(presignedUrl);

    employeeRepository.save(employee);
    return presignedUrl;
  }

  /**
   * Search for roommates under the same HouseID
   */
  public List<EmployeeNamePhoneDTO> getRoommates(String houseId) {
    return employeeRepository.findRoommatesByHouseId(houseId);
  }

  public Optional<Employee> getEmployeeByUserId(String userIdStr) {
    UUID userId = UUID.fromString(userIdStr);
    return employeeRepository.findByUserId(userId);
  }
}
