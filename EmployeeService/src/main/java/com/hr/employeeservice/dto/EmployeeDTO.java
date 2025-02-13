package com.hr.employeeservice.dto;

import com.hr.employeeservice.domain.*;

import java.time.LocalDate;

import lombok.Data;

@Data
public class EmployeeDTO {
  private String userId;
  private String firstName;
  private String lastName;
  private String preferredName;
  private String email;
  private String cellPhone;
  private String alternatePhone;

  private String gender;
  private String ssn; // Masked
  private LocalDate dob;

  private String houseId;
  private Boolean driverLicense;
  private String driverLicenseExpiration;
  private LocalDate startDate;
  private LocalDate endDate;

  private Address address;
  private Contact contact;
  private VisaStatus visaStatus;
  private PersonalDocument personalDocument;
  private String profilePictureUrl;

  public EmployeeDTO(Employee employee, Address address, Contact contact, VisaStatus visaStatus, PersonalDocument personalDocument) {
    this.userId = employee.getUserId();
    this.firstName = employee.getFirstName();
    this.lastName = employee.getLastName();
    this.preferredName = employee.getPreferredName();
    this.email = employee.getEmail();
    this.cellPhone = employee.getCellPhone();
    this.alternatePhone = employee.getAlternatePhone();

    this.gender = employee.getGender();
    this.ssn = employee.getSsn(); // Already masked in Controller
    this.dob = employee.getDob();
    this.profilePictureUrl = employee.getProfilePictureUrl();
    this.houseId = employee.getHouseId();
    this.driverLicense = employee.getDriverLicense();
    this.driverLicenseExpiration = employee.getDriverLicenseExpiration();
    this.startDate = employee.getStartDate();
    this.endDate = employee.getEndDate();
    this.address = address;
    this.contact = contact;
    this.visaStatus = visaStatus;
    this.personalDocument = personalDocument;
  }
}
