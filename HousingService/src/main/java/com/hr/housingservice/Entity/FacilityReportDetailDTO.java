package com.hr.housingservice.Entity;


import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FacilityReportDetailDTO {
    private Integer id;
    private FacilityReport facilityReport;
    private String employeeId;
    private String comment;
    private LocalDateTime createDate;
    private LocalDateTime lastModificationDate;

    private String author;
}

