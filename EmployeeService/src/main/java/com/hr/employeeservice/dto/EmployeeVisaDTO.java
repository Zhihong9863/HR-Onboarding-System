package com.hr.employeeservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Setter
@Getter
public class EmployeeVisaDTO {
  private String employeeId;
  private String name;
  private String visaType;
  private String expirationDate;
  private long daysLeft;

  // Static method to compute days left safely
  public static long calculateDaysLeft(String startDate, String endDate) {
    try {
      LocalDate start = LocalDate.parse(startDate);
      LocalDate end = LocalDate.parse(endDate);
      return ChronoUnit.DAYS.between(start, end);
    } catch (Exception e) {
      return -1; // Return -1 in case of invalid dates
    }
  }
}

