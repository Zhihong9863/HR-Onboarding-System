package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

  @Autowired
  private EmployeeRepository employeeRepository;

  @Autowired
  private S3Service s3Service;

  /**
   * Check employee by email
   */
  public Optional<Employee> getEmployeeByEmail(String email) {
    return employeeRepository.findByEmail(email);
  }

  /**
   * Get the first employee (demo only)
   */
  public Optional<Employee> getFirstEmployee() {
    return employeeRepository.findAll().stream().findFirst();
  }

  /**
   * Find employee by employeeId (string sub from Cognito)
   * Also mask SSN if it has length >= 9
   */
  public Optional<Employee> getEmployeeById(String employeeId) {
    return employeeRepository.findByEmployeeId(employeeId).map(emp -> {
      if (emp.getSsn() != null && emp.getSsn().length() >= 9) {
        emp.setSsn("XXX-XX-" + emp.getSsn().substring(7));
      } else {
        emp.setSsn("XXX-XX-XXXX");
      }
      return emp;
    });
  }

  public Map<String, String> getEmployeeNamesByIds(List<String> employeeIds) {
    return employeeRepository.findByEmployeeIdIn(employeeIds).stream()
            .collect(Collectors.toMap(Employee::getEmployeeId, Employee::getPreferredName));
  }
  /**
   * If not found, create a new record with employeeId. If found, just return it.
   */
  public Employee initEmployee(String employeeId) {
    Optional<Employee> existing = employeeRepository.findByEmployeeId(employeeId);
    if (existing.isPresent()) {
      return existing.get();
    } else {
      Employee newEmp = new Employee();
      newEmp.setEmployeeId(employeeId);
      return employeeRepository.save(newEmp);
    }
  }

  /**
   * Update partial fields while keeping SSN read-only
   */
  public Employee updateEmployee(String employeeId, Employee updatedEmployee) {
    Optional<Employee> existingOpt = employeeRepository.findByEmployeeId(employeeId);
    if (existingOpt.isPresent()) {
      Employee existing = existingOpt.get();

      // Keep the same _id in Mongo
      updatedEmployee.setId(existing.getId());

      // Keep the same employeeId
      updatedEmployee.setEmployeeId(existing.getEmployeeId());

      // Update allowed fields
      existing.setFirstName(updatedEmployee.getFirstName());
      existing.setLastName(updatedEmployee.getLastName());
      existing.setPreferredName(updatedEmployee.getPreferredName());
      existing.setEmail(updatedEmployee.getEmail());
      existing.setCellPhone(updatedEmployee.getCellPhone());
      existing.setAlternatePhone(updatedEmployee.getAlternatePhone());
      existing.setGender(updatedEmployee.getGender());
      existing.setDob(updatedEmployee.getDob());
      existing.setHouseId(updatedEmployee.getHouseId());
      existing.setDriverLicense(updatedEmployee.getDriverLicense());
      existing.setDriverLicenseExpiration(updatedEmployee.getDriverLicenseExpiration());
      existing.setStartDate(updatedEmployee.getStartDate());
      existing.setEndDate(updatedEmployee.getEndDate());
      existing.setProfilePictureUrl(updatedEmployee.getProfilePictureUrl());

      // Overwrite these lists
      existing.setAddresses(updatedEmployee.getAddresses());
      existing.setContacts(updatedEmployee.getContacts());
      existing.setVisaStatuses(updatedEmployee.getVisaStatuses());
      existing.setPersonalDocuments(updatedEmployee.getPersonalDocuments());

      // Keep SSN read-only
      existing.setSsn(existing.getSsn());

      return employeeRepository.save(existing);
    } else {
      throw new RuntimeException("Employee not found with employeeId: " + employeeId);
    }
  }

  /**
   * Upload file and add the presigned URL into personalDocuments
   */
  public String uploadDocument(String employeeId, MultipartFile file) throws IOException {
    Employee employee = employeeRepository.findByEmployeeId(employeeId)
            .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));

    // Prefer using email folder if available, otherwise fallback to employeeId
    String folderName = (employee.getEmail() != null && !employee.getEmail().isEmpty())
            ? employee.getEmail() : employeeId;

    String presignedUrl = s3Service.uploadFile(folderName, file);

    if (employee.getPersonalDocuments() == null) {
      employee.setPersonalDocuments(new ArrayList<>());
    }
    employee.getPersonalDocuments().add(presignedUrl);

    employeeRepository.save(employee);
    return presignedUrl;
  }

  /**
   * Get roommates by houseId
   */
  public List<Employee> getRoommates(String houseId) {
    return employeeRepository.findEmployeesByHouseId(houseId);
  }

  public Map<Integer, List<Employee>> getRoommatesByHouseIds(List<Integer> houseIds) {
    // Retrieve all employees for the given house IDs
    List<Employee> allEmployees = employeeRepository.findByHouseIdIn(houseIds.stream()
            .map(String::valueOf) // Convert Integer IDs to String
            .collect(Collectors.toList()));

    // Group employees by houseId
    return allEmployees.stream()
            .collect(Collectors.groupingBy(emp -> Integer.valueOf(emp.getHouseId())));
  }
}
