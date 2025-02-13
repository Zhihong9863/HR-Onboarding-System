package com.hr.employeeservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Getter
@Setter
@Document(collection = "employees")
public class Employee {

  // Getters and Setters
  @Id
  private String id;

  @Field("UserID")
  private String userId;
  @Field("FirstName")
  private String firstName;
  @Field("LastName")
  private String lastName;

  @Field("PreferredName")
  private String preferredName;

  @Field("email")
  private String email;

  @Field("CellPhone")
  private String cellPhone;

  @Field("AlternatePhone")
  private String alternatePhone;

  @Field("gender")
  private String gender;

  @Field("SSN")
  private String ssn;

  @Field("DOB")
  private LocalDate dob;

  @Field("startDate")
  private LocalDate startDate;

  @Field("endDate")
  private LocalDate endDate;

  @Field("HouseID")
  private String houseId;

  @Field("driverLicense")
  private Boolean driverLicense;

  @Field("driverLicenseExpiration")
  private String driverLicenseExpiration;

  @Field("Contact")
  private List<String> contacts;

  @Field("address")
  private List<String> addresses;

  @Field("VisaStatus ")
  private List<String> visaStatuses;

  @Field("PersonalDocument")
  private List<String> personalDocuments;



  private String profilePictureUrl;


}
