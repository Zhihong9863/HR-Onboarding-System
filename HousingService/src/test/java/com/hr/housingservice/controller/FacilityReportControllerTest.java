package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.FacilityReportController;
import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import com.hr.housingservice.Service.FacilityReportService;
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
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class FacilityReportControllerTest {

    private MockMvc mockMvc;

    @Mock
    private FacilityReportService facilityReportService;

    @InjectMocks
    private FacilityReportController facilityReportController;

    private ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    public void setup() {
        mockMvc = MockMvcBuilders.standaloneSetup(facilityReportController).build();
    }

    @Test
    public void testGetAllReports() throws Exception {
        FacilityReport report1 = FacilityReport.builder()
                .id(1)
                .employeeId("emp1")
                .title("Title 1")
                .description("Description 1")
                .status("open")
                .createDate(LocalDateTime.now())
                .reportDetails(Collections.emptyList())
                .build();

        FacilityReport report2 = FacilityReport.builder()
                .id(2)
                .employeeId("emp2")
                .title("Title 2")
                .description("Description 2")
                .status("closed")
                .createDate(LocalDateTime.now())
                .reportDetails(Collections.emptyList())
                .build();

        List<FacilityReport> reports = Arrays.asList(report1, report2);
        when(facilityReportService.findAll()).thenReturn(reports);

        mockMvc.perform(get("/houses/facilityreports"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].employeeId").value("emp1"))
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].employeeId").value("emp2"));
    }

    @Test
    public void testGetReportById() throws Exception {
        FacilityReportWithAuthor report = FacilityReportWithAuthor.builder()
                .id(1)
                .facilityId(100)
                .employeeId("emp1")
                .title("Title 1")
                .description("Description 1")
                .status("open")
                .createDate(LocalDateTime.now())
                .reportDetails(Collections.emptyList())
                .author("TBD")
                .build();

        when(facilityReportService.findById(1)).thenReturn(report);

        mockMvc.perform(get("/houses/facilityreports/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.facilityId").value(100))
                .andExpect(jsonPath("$.employeeId").value("emp1"))
                .andExpect(jsonPath("$.title").value("Title 1"))
                .andExpect(jsonPath("$.author").value("TBD"));
    }

    @Test
    public void testAddReport() throws Exception {
        FacilityReport inputReport = FacilityReport.builder()
                .employeeId("emp1")
                .title("Title 1")
                .description("Description 1")
                .status("open")
                .build();

        FacilityReport savedReport = FacilityReport.builder()
                .id(1)
                .employeeId("emp1")
                .title("Title 1")
                .description("Description 1")
                .status("open")
                .createDate(LocalDateTime.now())
                .reportDetails(Collections.emptyList())
                .build();

        when(facilityReportService.addReport(any(FacilityReport.class))).thenReturn(savedReport);

        mockMvc.perform(post("/houses/facilityreports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputReport)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.employeeId").value("emp1"))
                .andExpect(jsonPath("$.title").value("Title 1"));
    }
}
