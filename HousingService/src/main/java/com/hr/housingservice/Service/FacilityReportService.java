package com.hr.housingservice.Service;

import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportDetailDTO;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import com.hr.housingservice.Repository.FacilityReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class FacilityReportService {

    @Autowired
    private FacilityReportRepository facilityReportRepository;

    public List<FacilityReport> findAll() {
        return facilityReportRepository.findAll();
    }

    public FacilityReportWithAuthor findById(int id) {
        FacilityReport facilityReport = facilityReportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReport with id " + id + " not found."));
        // api call to get author
        String author = "TBD";
        // api call to get author2
        String author2 = "TBD";


        return FacilityReportWithAuthor.builder().id(facilityReport.getId())
                .facilityId(facilityReport.getFacility().getId())
                .facilityId(facilityReport.getFacility().getId()) // assuming Facility has an getId() method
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
        return facilityReportRepository.save(facilityReport);
    }

    public FacilityReport updateReport(FacilityReport facilityReport) {
        return facilityReportRepository.save(facilityReport);
    }




}
