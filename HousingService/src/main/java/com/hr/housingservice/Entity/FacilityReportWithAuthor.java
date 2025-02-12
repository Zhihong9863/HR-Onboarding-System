package com.hr.housingservice.Entity;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FacilityReportWithAuthor {
    private Integer id;
    private Integer facilityId;      // extracted from facility.getId()
    private String employeeId;
    private String title;
    private String description;
    private LocalDateTime createDate;
    private List<FacilityReportDetailDTO> reportDetails;
    private String status;
    private String author;           // additional field for author
}

