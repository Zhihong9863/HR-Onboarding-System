package com.hr.employeeservice.dto;

import lombok.Data;

@Data
public class DigitalDocumentDTO {
    private Long id;
    private String employeeId;
    private String title;
    private String path;
    private String description;
    private Boolean isRequired;
    private String type;
}
