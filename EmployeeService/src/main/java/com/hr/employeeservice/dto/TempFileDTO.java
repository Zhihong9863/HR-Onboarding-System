package com.hr.employeeservice.dto;

import lombok.Data;

import java.time.Instant;

@Data
public class TempFileDTO {
    private String key;
    private String fileName;
    private String presignedUrl;
    private long size;
    private Instant lastModified;
}
