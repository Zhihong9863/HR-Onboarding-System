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
import java.util.Optional;

@Service
public class EmployeeService {

  @Autowired
  private EmployeeRepository employeeRepository;

  @Autowired
  private S3Service s3Service;

  public Optional<Employee> getEmployeeByEmail(String email) {
    return employeeRepository.findByEmail(email);
  }

  public Optional<Employee> getFirstEmployee() {
    return employeeRepository.findAll().stream().findFirst();
  }

  /**
   * Find employee by employeeId and mask SSN for safety.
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

  /**
   * Initialize an employee record if not exists.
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
   * Update allowed fields of an employee, preserving SSN.
   */
  public Employee updateEmployee(String employeeId, Employee updatedEmployee) {
    Optional<Employee> existingOpt = employeeRepository.findByEmployeeId(employeeId);
    if (existingOpt.isEmpty()) {
      throw new RuntimeException("Employee not found with employeeId: " + employeeId);
    }
    Employee existing = existingOpt.get();
    updatedEmployee.setId(existing.getId());
    updatedEmployee.setEmployeeId(existing.getEmployeeId());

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

    existing.setAddresses(updatedEmployee.getAddresses());
    existing.setContacts(updatedEmployee.getContacts());
    existing.setVisaStatuses(updatedEmployee.getVisaStatuses());
    existing.setPersonalDocuments(updatedEmployee.getPersonalDocuments());

    // Preserve SSN
    existing.setSsn(existing.getSsn());

    return employeeRepository.save(existing);
  }

  /**
   * Upload document.
   * In our new flow, the Form page does temporary upload via S3Service.uploadToTemp,
   * so this method may not be used.
   */
  public String uploadDocument(String employeeId, MultipartFile file) throws IOException {
    // For final upload, you might use a different logic (e.g. moving file from temp to final).
    // Here we simply call uploadToTemp as an example.
    return s3Service.uploadToTemp(employeeId, file);
  }

  public List<EmployeeNamePhoneDTO> getRoommates(String houseId) {
    return employeeRepository.findRoommatesByHouseId(houseId);
  }


}
