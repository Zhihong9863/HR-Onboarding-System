package com.hr.employeeservice.domain;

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
public class Contact {
  private String id;
  private String firstName;
  private String lastName;
  private String cellPhone;
  private String alternatePhone;
  private String email;
  private String relationship;
  private String type;
}
