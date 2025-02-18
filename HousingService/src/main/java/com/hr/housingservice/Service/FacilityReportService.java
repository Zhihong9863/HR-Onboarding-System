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


    private final FacilityReportDao facilityReportDao;
    @Autowired
    public FacilityReportService(FacilityReportDao facilityReportDao) {
        this.facilityReportDao = facilityReportDao;
    }

    public List<FacilityReport> findAll() {
        return facilityReportDao.findAll();
    }

    public FacilityReportWithAuthor findById(int id) {
        FacilityReport facilityReport = facilityReportDao.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReport with id " + id + " not found."));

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
                                        .build())
                                .collect(Collectors.toList())
                )
                .build();
    }

    public FacilityReport addReport(FacilityReport facilityReport) {
        return facilityReportDao.save(facilityReport);
    }

    public FacilityReport updateReportOnStatus(FacilityReport facilityReport) {
        FacilityReport existingReport = facilityReportDao.findById(facilityReport.getId())
                .orElseThrow(() -> new RuntimeException("FacilityReport with id " + facilityReport.getId() + " not found."));
        existingReport.setStatus(facilityReport.getStatus());
        return facilityReportDao.update(existingReport);
    }

}
