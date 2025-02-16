package com.hr.housingservice.Entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee {

  private String id; // Mongo _id

  private String userId; // Store Cognito sub as string

  private String employeeId; // Store Cognito sub as string

  private String firstName;

  private String lastName;

  private String preferredName;

  private String email;

  private String cellPhone;

  private String alternatePhone;

  private String gender;

  private String ssn;

  private LocalDate dob;

  private LocalDate startDate;

  private LocalDate endDate;

  private String houseId;

  private Boolean driverLicense;

  private String driverLicenseExpiration;

  private List<String> contacts;

  private List<String> addresses;

  private List<String> visaStatuses;

  private List<String> personalDocuments;

  private String profilePictureUrl;
}
