package com.hr.employeeservice.domain;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "employees")
public class Employee {

  @Id
  private String id; // Mongo _id (ObjectId)

  @Field("UserID")
  private String userId; // Store Cognito sub as string

  @Field("employee_id")
  private String employeeId; // Store Cognito sub as a string

  @Field("FirstName")
  private String firstName;

  @Field("MiddleName")
  private String middleName;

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

  @Field("VisaStatus")
  private List<String> visaStatuses;

  @Field("PersonalDocument")
  private List<String> personalDocuments;


  @Field("visaDocuments")
  private List<VisaDocument> visaDocuments;// List of uploaded visa documents




  private String profilePictureUrl;
}
