package com.hr.employeeservice.domain;
import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class EmployeeNamePhoneDTO {
    private String preferredName;
    private String cellPhone;
}
