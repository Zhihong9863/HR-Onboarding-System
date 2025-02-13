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
public class VisaStatus {
  private String id;
  private String visaType;
  private boolean activeFlag;
  private String startDate;
  private String endDate;
  private String lastModificationDate;
}