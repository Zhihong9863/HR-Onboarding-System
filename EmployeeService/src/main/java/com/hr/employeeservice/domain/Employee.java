package com.hr.employeeservice.domain;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Data
@Document(collection = "employees")
public class Employee {

  // Getters and Setters

  @Field("UserID")
  private String userId;
  private String FirstName;
  private String LastName;
  private String PreferredName;
  private String email;// Unique Identifier

  private String CellPhone;

}
