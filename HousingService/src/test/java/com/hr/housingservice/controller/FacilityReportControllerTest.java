package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.FacilityReportController;
import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import com.hr.housingservice.Service.FacilityReportService;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(FacilityReportController.class)
@Import(FacilityReportControllerTest.MockConfig.class)
@AutoConfigureMockMvc(addFilters = false)
public class FacilityReportControllerTest {

    @TestConfiguration
    static class MockConfig {
        @Bean
        public FacilityReportService facilityReportService() {
            return Mockito.mock(FacilityReportService.class);
        }
    }

    @javax.annotation.Resource
    private MockMvc mockMvc;

    @javax.annotation.Resource
    private ObjectMapper objectMapper;

    @javax.annotation.Resource
    private FacilityReportService facilityReportService;

    @Test
    void testGetAllReports() throws Exception {
        FacilityReport report1 = FacilityReport.builder()
                .id(1)
                .title("Report 1")
                .description("Description 1")
                .employeeId("emp1")
                .createDate(LocalDateTime.now())
                .status("OPEN")
                .build();
        FacilityReport report2 = FacilityReport.builder()
                .id(2)
                .title("Report 2")
                .description("Description 2")
                .employeeId("emp2")
                .createDate(LocalDateTime.now())
                .status("CLOSED")
                .build();
        when(facilityReportService.findAll()).thenReturn(List.of(report1, report2));

        mockMvc.perform(get("/houses/facility-reports"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].title", is("Report 1")))
                .andExpect(jsonPath("$[1].id", is(2)))
                .andExpect(jsonPath("$[1].status", is("CLOSED")));
    }

    @Test
    void testGetReportById_Found() throws Exception {
        FacilityReportWithAuthor dto = FacilityReportWithAuthor.builder()
                .id(1)
                .facilityId(100)
                .employeeId("emp1")
                .title("Report 1")
                .description("Description 1")
                .createDate(LocalDateTime.now())
                .status("OPEN")
                .reportDetails(List.of())
                .build();
        when(facilityReportService.findById(1)).thenReturn(dto);

        mockMvc.perform(get("/houses/facility-reports/{id}", 1))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.facilityId", is(100)))
                .andExpect(jsonPath("$.title", is("Report 1")));
    }

    @Test
    void testAddReport() throws Exception {
        FacilityReport input = FacilityReport.builder()
                .title("New Report")
                .description("New Description")
                .employeeId("emp-new")
                .status("OPEN")
                .build();

        FacilityReport saved = FacilityReport.builder()
                .id(10)
                .title("New Report")
                .description("New Description")
                .employeeId("emp-new")
                .status("OPEN")
                .createDate(LocalDateTime.now())
                .build();

        when(facilityReportService.addReport(ArgumentMatchers.any(FacilityReport.class))).thenReturn(saved);

        mockMvc.perform(post("/houses/facility-reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(10)))
                .andExpect(jsonPath("$.title", is("New Report")));
    }

    @Test
    void testUpdateReportOnStatus() throws Exception {
        FacilityReport input = FacilityReport.builder()
                .id(10)
                .status("CLOSED")
                .build();

        FacilityReport updated = FacilityReport.builder()
                .id(10)
                .title("Some Report")
                .description("Some Description")
                .employeeId("emp-update")
                .status("CLOSED")
                .createDate(LocalDateTime.now())
                .build();

        when(facilityReportService.updateReportOnStatus(ArgumentMatchers.any(FacilityReport.class)))
                .thenReturn(updated);

        mockMvc.perform(patch("/houses/facility-reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(10)))
                .andExpect(jsonPath("$.status", is("CLOSED")));
    }
}
