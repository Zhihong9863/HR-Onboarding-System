package com.hr.employeeservice.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Getter
@Setter
public class VisaDocument {
  private String userId;
  private String documentType; // E.g., "OPT Receipt", "OPT EAD"
  private String fileUrl; // AWS S3 URL
  private String status; // pending, approved, rejected
  private String hrFeedback; // If rejected, HR feedback is stored here
  private Instant uploadDate;
}
