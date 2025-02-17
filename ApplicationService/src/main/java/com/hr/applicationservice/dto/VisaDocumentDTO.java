package com.hr.applicationservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VisaDocumentDTO {
    private String userId;
    private String documentType;
    private String fileUrl;
    private String status;
    private String hrFeedback;
    private Instant uploadDate;
}
