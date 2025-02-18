package com.hr.housingservice.service;

import com.hr.housingservice.Dao.FacilityReportDetailDao;
import com.hr.housingservice.Entity.FacilityReportDetail;
import com.hr.housingservice.Service.FacilityReportDetailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class FacilityReportDetailServiceTest {

    @Mock
    private FacilityReportDetailDao facilityReportDetailDao;

    @InjectMocks
    private FacilityReportDetailService facilityReportDetailService;

    private FacilityReportDetail detail;

    @BeforeEach
    void setUp() {
        detail = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("Initial comment")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
    }

    @Test
    void testGetAllDetails() {
        when(facilityReportDetailDao.findAll()).thenReturn(List.of(detail));
        List<FacilityReportDetail> list = facilityReportDetailService.getAllDetails();
        assertNotNull(list);
        assertEquals(1, list.size());
        assertEquals("Initial comment", list.get(0).getComment());
    }

    @Test
    void testGetDetailById_Found() {
        when(facilityReportDetailDao.findById(1)).thenReturn(Optional.of(detail));
        FacilityReportDetail found = facilityReportDetailService.getDetailById(1);
        assertNotNull(found);
        assertEquals(1, found.getId());
        assertEquals("emp1", found.getEmployeeId());
    }

    @Test
    void testGetDetailById_NotFound() {
        when(facilityReportDetailDao.findById(1)).thenReturn(Optional.empty());
        Exception ex = assertThrows(RuntimeException.class, () -> facilityReportDetailService.getDetailById(1));
        assertEquals("FacilityReportDetail with id 1 not found.", ex.getMessage());
    }

    @Test
    void testAddDetail() {
        when(facilityReportDetailDao.save(any(FacilityReportDetail.class))).thenReturn(detail);
        FacilityReportDetail saved = facilityReportDetailService.addDetail(detail);
        assertNotNull(saved);
        assertEquals(1, saved.getId());
    }

    @Test
    void testUpdateDetail() {
        when(facilityReportDetailDao.update(any(FacilityReportDetail.class))).thenReturn(detail);
        FacilityReportDetail updated = facilityReportDetailService.updateDetail(detail);
        assertNotNull(updated);
        assertEquals("Initial comment", updated.getComment());
    }

    @Test
    void testDeleteDetailById() {
        doNothing().when(facilityReportDetailDao).deleteById(1);
        facilityReportDetailService.deleteDetailById(1);
        verify(facilityReportDetailDao, times(1)).deleteById(1);
    }

    @Test
    void testGetDetailsByReportId() {
        when(facilityReportDetailDao.findByFacilityReportId(100)).thenReturn(List.of(detail));
        List<FacilityReportDetail> details = facilityReportDetailService.getDetailsByReportId(100);
        assertNotNull(details);
        assertEquals(1, details.size());
    }

    @Test
    void testDetailExists() {
        when(facilityReportDetailDao.existsById(1)).thenReturn(true);
        assertTrue(facilityReportDetailService.detailExists(1));
    }

    @Test
    void testDeleteAllDetails() {
        doNothing().when(facilityReportDetailDao).deleteAll();
        facilityReportDetailService.deleteAllDetails();
        verify(facilityReportDetailDao, times(1)).deleteAll();
    }

    @Test
    void testPatchDetail() {
        // 模拟 detail 存在
        when(facilityReportDetailDao.findById(1)).thenReturn(Optional.of(detail));
        // 模拟 DAO.update 返回更新后的 detail
        FacilityReportDetail patched = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("Patched comment")
                .createDate(detail.getCreateDate())
                .lastModificationDate(LocalDateTime.now())
                .build();
        when(facilityReportDetailDao.update(any(FacilityReportDetail.class))).thenReturn(patched);

        FacilityReportDetail updateFields = FacilityReportDetail.builder()
                .id(1)
                .comment("Patched comment")
                .build();
        FacilityReportDetail result = facilityReportDetailService.patchDetail(1, updateFields);
        assertNotNull(result);
        assertEquals("Patched comment", result.getComment());
    }
}
