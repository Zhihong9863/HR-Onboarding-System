package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.FacilityReportDetailController;
import com.hr.housingservice.Entity.FacilityReportDetail;
import com.hr.housingservice.Service.FacilityReportDetailService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.mockito.Mockito;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.time.LocalDateTime;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(FacilityReportDetailController.class)
@Import(FacilityReportDetailControllerTest.MockConfig.class)
@AutoConfigureMockMvc(addFilters = false)
public class FacilityReportDetailControllerTest {

    @TestConfiguration
    static class MockConfig {
        @Bean
        public FacilityReportDetailService facilityReportDetailService() {
            return Mockito.mock(FacilityReportDetailService.class);
        }
    }

    @javax.annotation.Resource
    private MockMvc mockMvc;

    @javax.annotation.Resource
    private ObjectMapper objectMapper;

    @javax.annotation.Resource
    private FacilityReportDetailService facilityReportDetailService;

    @Test
    void testGetAllDetails() throws Exception {
        FacilityReportDetail detail1 = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("Comment 1")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
        FacilityReportDetail detail2 = FacilityReportDetail.builder()
                .id(2)
                .employeeId("emp2")
                .comment("Comment 2")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();

        when(facilityReportDetailService.getAllDetails()).thenReturn(List.of(detail1, detail2));

        mockMvc.perform(get("/houses/facility-report-details"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].comment", is("Comment 1")))
                .andExpect(jsonPath("$[1].id", is(2)))
                .andExpect(jsonPath("$[1].employeeId", is("emp2")));
    }

    @Test
    void testGetDetailById_Found() throws Exception {
        FacilityReportDetail detail = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("Found comment")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
        when(facilityReportDetailService.getDetailById(1)).thenReturn(detail);

        mockMvc.perform(get("/houses/facility-report-details/{id}", 1))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.comment", is("Found comment")));
    }

    @Test
    void testCreateDetail() throws Exception {
        FacilityReportDetail input = FacilityReportDetail.builder()
                .employeeId("emp-new")
                .comment("New comment")
                .build();
        FacilityReportDetail created = FacilityReportDetail.builder()
                .id(10)
                .employeeId("emp-new")
                .comment("New comment")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
        when(facilityReportDetailService.addDetail(ArgumentMatchers.any(FacilityReportDetail.class)))
                .thenReturn(created);

        mockMvc.perform(post("/houses/facility-report-details")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(10)))
                .andExpect(jsonPath("$.employeeId", is("emp-new")));
    }

    @Test
    void testUpdateDetail() throws Exception {
        FacilityReportDetail input = FacilityReportDetail.builder()
                .id(5)
                .employeeId("emp5")
                .comment("Updated comment")
                .build();
        FacilityReportDetail updated = FacilityReportDetail.builder()
                .id(5)
                .employeeId("emp5")
                .comment("Updated comment")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
        when(facilityReportDetailService.detailExists(5)).thenReturn(true);
        when(facilityReportDetailService.updateDetail(ArgumentMatchers.any(FacilityReportDetail.class)))
                .thenReturn(updated);

        mockMvc.perform(put("/houses/facility-report-details/{id}", 5)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(5)))
                .andExpect(jsonPath("$.comment", is("Updated comment")));
    }

    @Test
    void testDeleteDetail() throws Exception {
        doNothing().when(facilityReportDetailService).deleteDetailById(5);

        mockMvc.perform(delete("/houses/facility-report-details/{id}", 5))
                .andExpect(status().isNoContent());
    }

    @Test
    void testGetDetailsByReportId() throws Exception {
        FacilityReportDetail detail = FacilityReportDetail.builder()
                .id(1)
                .employeeId("emp1")
                .comment("By report")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
        when(facilityReportDetailService.getDetailsByReportId(100)).thenReturn(List.of(detail));

        mockMvc.perform(get("/houses/facility-report-details/report/{reportId}", 100))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is(1)));
    }

    @Test
    void testDeleteAllDetails() throws Exception {
        doNothing().when(facilityReportDetailService).deleteAllDetails();
        mockMvc.perform(delete("/houses/facility-report-details"))
                .andExpect(status().isNoContent());
    }

    @Test
    void testPartialUpdateDetail() throws Exception {
        when(facilityReportDetailService.detailExists(7)).thenReturn(true);
        FacilityReportDetail patched = FacilityReportDetail.builder()
                .id(7)
                .employeeId("emp7")
                .comment("Patched comment")
                .createDate(LocalDateTime.now())
                .lastModificationDate(LocalDateTime.now())
                .build();
        when(facilityReportDetailService.patchDetail(eq(7), ArgumentMatchers.any(FacilityReportDetail.class)))
                .thenReturn(patched);

        FacilityReportDetail input = FacilityReportDetail.builder()
                .id(7)
                .comment("Patched comment")
                .build();

        mockMvc.perform(patch("/houses/facility-report-details")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(7)))
                .andExpect(jsonPath("$.comment", is("Patched comment")));
    }
}
