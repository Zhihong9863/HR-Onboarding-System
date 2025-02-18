package com.hr.housingservice.service;

import com.hr.housingservice.Dao.FacilityReportDao;
import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import com.hr.housingservice.Service.FacilityReportService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class FacilityReportServiceTest {

    @Mock
    private FacilityReportDao facilityReportDao;

    @InjectMocks
    private FacilityReportService facilityReportService;

    private FacilityReport facilityReport;

    @BeforeEach
    void setUp() {
        facilityReport = FacilityReport.builder()
                .id(1)
                .employeeId("emp1")
                .title("Test Report")
                .description("Test Description")
                .status("OPEN")
                .createDate(LocalDateTime.now())
                .reportDetails(Collections.emptyList())
                .build();
        facilityReport.setFacility(
                com.hr.housingservice.Entity.Facility.builder()
                        .id(100)
                        .build()
        );
    }

    @Test
    void testFindAll() {
        when(facilityReportDao.findAll()).thenReturn(List.of(facilityReport));

        List<FacilityReport> reports = facilityReportService.findAll();
        assertNotNull(reports);
        assertEquals(1, reports.size());
        assertEquals("Test Report", reports.get(0).getTitle());
    }

    @Test
    void testFindById_Found() {
        when(facilityReportDao.findById(1)).thenReturn(Optional.of(facilityReport));

        FacilityReportWithAuthor dto = facilityReportService.findById(1);
        assertNotNull(dto);
        assertEquals(1, dto.getId());
        assertEquals(100, dto.getFacilityId());
        assertEquals("Test Report", dto.getTitle());
        assertNotNull(dto.getReportDetails());
        assertEquals(0, dto.getReportDetails().size());
    }

    @Test
    void testFindById_NotFound() {
        when(facilityReportDao.findById(1)).thenReturn(Optional.empty());
        Exception exception = assertThrows(RuntimeException.class, () -> {
            facilityReportService.findById(1);
        });
        assertEquals("FacilityReport with id 1 not found.", exception.getMessage());
    }

    @Test
    void testAddReport() {
        when(facilityReportDao.save(any(FacilityReport.class))).thenReturn(facilityReport);

        FacilityReport saved = facilityReportService.addReport(facilityReport);
        assertNotNull(saved);
        assertEquals(1, saved.getId());
    }

    @Test
    void testUpdateReportOnStatus() {
        facilityReport.setStatus("OPEN");
        when(facilityReportDao.findById(1)).thenReturn(Optional.of(facilityReport));
        FacilityReport updatedReport = FacilityReport.builder()
                .id(1)
                .employeeId("emp1")
                .title("Test Report")
                .description("Test Description")
                .status("CLOSED")
                .createDate(facilityReport.getCreateDate())
                .reportDetails(Collections.emptyList())
                .build();
        updatedReport.setFacility(facilityReport.getFacility());
        when(facilityReportDao.update(any(FacilityReport.class))).thenReturn(updatedReport);

        FacilityReport result = facilityReportService.updateReportOnStatus(
                FacilityReport.builder().id(1).status("CLOSED").build()
        );
        assertNotNull(result);
        assertEquals("CLOSED", result.getStatus());
    }
}
