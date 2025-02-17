package com.hr.applicationservice.dto;

import lombok.Data;

@Data
public class UpdateApplicationRequest {
    private String status;
    private String comment;
    private String applicationType;
}