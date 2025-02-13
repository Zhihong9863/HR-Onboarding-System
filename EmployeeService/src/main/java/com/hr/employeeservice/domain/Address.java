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
public class Address {
  private String id;
  private String addressLine1;
  private String addressLine2;
  private String city;
  private String state;
  private String zip;
}