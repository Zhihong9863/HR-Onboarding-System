package com.hr.housingservice.Service;

import com.hr.housingservice.Dao.FacilityReportDao;
import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportDetailDTO;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class FacilityReportService {

    @Autowired
    private FacilityReportDao facilityReportDao;

    public List<FacilityReport> findAll() {
        return facilityReportDao.findAll();
    }

    public FacilityReportWithAuthor findById(int id) {
        FacilityReport facilityReport = facilityReportDao.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReport with id " + id + " not found."));
        // API calls to get author information
        String author = "TBD";
        String author2 = "TBD";

        return FacilityReportWithAuthor.builder()
                .id(facilityReport.getId())
                .facilityId(facilityReport.getFacility().getId())
                .employeeId(facilityReport.getEmployeeId())
                .title(facilityReport.getTitle())
                .description(facilityReport.getDescription())
                .createDate(facilityReport.getCreateDate())
                .status(facilityReport.getStatus())
                .reportDetails(
                        facilityReport.getReportDetails().stream()
                                .map(detail -> FacilityReportDetailDTO.builder()
                                        .id(detail.getId())
                                        .facilityReport(detail.getFacilityReport())
                                        .employeeId(detail.getEmployeeId())
                                        .comment(detail.getComment())
                                        .createDate(detail.getCreateDate())
                                        .lastModificationDate(detail.getLastModificationDate())
                                        .author(author2)
                                        .build())
                                .collect(Collectors.toList())
                )
                .author(author2)
                .build();
    }

    public FacilityReport addReport(FacilityReport facilityReport) {
        return facilityReportDao.save(facilityReport);
    }


    public FacilityReport updateReportOnStatus(int id,   String status) {
        FacilityReport existingReport = facilityReportDao.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReport with id " + id + " not found."));
        existingReport.setStatus(status);
        return facilityReportDao.update(existingReport);
    }

    public FacilityReport findReportById(int id) {
        return facilityReportDao.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReport with id " + id + " not found."));
    }
}
