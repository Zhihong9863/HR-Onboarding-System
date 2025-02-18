package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.FacilityReportDetailController;
import com.hr.housingservice.Entity.FacilityReportDetail;
import com.hr.housingservice.Service.FacilityReportDetailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class FacilityReportDetailControllerTest {

    private MockMvc mockMvc;

    @Mock
    private FacilityReportDetailService facilityReportDetailService;

    @InjectMocks
    private FacilityReportDetailController facilityReportDetailController;

    private ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    public void setup() {
        mockMvc = MockMvcBuilders.standaloneSetup(facilityReportDetailController).build();
    }

    @Test
    public void testGetAllDetails() throws Exception {
        FacilityReportDetail detail1 = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("comment1")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        FacilityReportDetail detail2 = FacilityReportDetail.builder()
                .id(2)
                .employeeId("emp2")
                .comment("comment2")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        List<FacilityReportDetail> details = Arrays.asList(detail1, detail2);
        when(facilityReportDetailService.getAllDetails()).thenReturn(details);

        mockMvc.perform(get("/houses/facility-report-details"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].employeeId").value("emp1"))
                .andExpect(jsonPath("$[0].comment").value("comment1"))
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].employeeId").value("emp2"))
                .andExpect(jsonPath("$[1].comment").value("comment2"));
    }

    @Test
    public void testGetDetailById() throws Exception {
        FacilityReportDetail detail = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("comment1")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        when(facilityReportDetailService.getDetailById(1)).thenReturn(detail);

        mockMvc.perform(get("/houses/facility-report-details/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.employeeId").value("emp1"))
                .andExpect(jsonPath("$.comment").value("comment1"));
    }

    @Test
    public void testCreateDetail() throws Exception {
        FacilityReportDetail inputDetail = FacilityReportDetail.builder()
                .employeeId("emp1")
                .comment("new comment")
                .build();

        FacilityReportDetail createdDetail = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("new comment")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        when(facilityReportDetailService.addDetail(any(FacilityReportDetail.class)))
                .thenReturn(createdDetail);

        mockMvc.perform(post("/houses/facility-report-details")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputDetail)))
                .andExpect(status().isCreated())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.employeeId").value("emp1"))
                .andExpect(jsonPath("$.comment").value("new comment"));
    }

    @Test
    public void testUpdateDetail() throws Exception {
        FacilityReportDetail updateDetail = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("updated comment")
                .build();

        when(facilityReportDetailService.detailExists(1)).thenReturn(true);
        when(facilityReportDetailService.updateDetail(any(FacilityReportDetail.class)))
                .thenReturn(updateDetail);

        mockMvc.perform(put("/houses/facility-report-details/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateDetail)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.comment").value("updated comment"));
    }

    @Test
    public void testDeleteDetail() throws Exception {
        mockMvc.perform(delete("/houses/facility-report-details/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetDetailsByReportId() throws Exception {
        FacilityReportDetail detail1 = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("comment1")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        FacilityReportDetail detail2 = FacilityReportDetail.builder()
                .id(2)
                .employeeId("emp2")
                .comment("comment2")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        List<FacilityReportDetail> details = Arrays.asList(detail1, detail2);
        when(facilityReportDetailService.getDetailsByReportId(10)).thenReturn(details);

        mockMvc.perform(get("/houses/facility-report-details/report/10"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[1].id").value(2));
    }

    @Test
    public void testDeleteAllDetails() throws Exception {
        mockMvc.perform(delete("/houses/facility-report-details"))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testPartialUpdateDetail() throws Exception {
        FacilityReportDetail partialDetail = FacilityReportDetail.builder()
                .id(1)
                .comment("partial updated comment")
                .build();

        when(facilityReportDetailService.detailExists(1)).thenReturn(true);
        when(facilityReportDetailService.patchDetail(eq(1), any(FacilityReportDetail.class)))
                .thenReturn(partialDetail);

        mockMvc.perform(patch("/houses/facility-report-details")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(partialDetail)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.comment").value("partial updated comment"));
    }
}
