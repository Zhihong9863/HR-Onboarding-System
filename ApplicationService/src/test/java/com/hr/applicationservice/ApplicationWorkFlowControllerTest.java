package com.hr.applicationservice;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.applicationservice.controller.ApplicationWorkFlowController;
import com.hr.applicationservice.domain.ApplicationWorkFlow;
import com.hr.applicationservice.dto.UpdateApplicationRequest;
import com.hr.applicationservice.service.ApplicationWorkFlowService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ApplicationWorkFlowController.class)

@AutoConfigureMockMvc(addFilters = false)
public class ApplicationWorkFlowControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ApplicationWorkFlowService appService;

    private ApplicationWorkFlow sampleApp;

    @BeforeEach
    public void setup() {
        sampleApp = new ApplicationWorkFlow();
        sampleApp.setId((long)1);
        sampleApp.setEmployeeId("emp1");
        sampleApp.setStatus("DRAFT");
        sampleApp.setComment("Initial draft");
        sampleApp.setApplicationType("Onboarding");
    }

    @Test
    public void testSubmitApplication() throws Exception {
        Mockito.when(appService.submitApplication(any(ApplicationWorkFlow.class)))
                .thenReturn(sampleApp);
        mockMvc.perform(post("/applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleApp)))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Initial draft")));
    }

    @Test
    public void testUpdateApplicationByEmployeeId() throws Exception {
        Mockito.when(appService.updateApplicationByEmployeeId(anyString(), any(ApplicationWorkFlow.class)))
                .thenReturn(sampleApp);
        mockMvc.perform(put("/applications/employee/{employeeId}", "emp1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleApp)))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Initial draft")));
    }

    @Test
    public void testSubmitAllDocuments() throws Exception {
        sampleApp.setStatus("PENDING");
        Mockito.when(appService.submitAllDocuments("emp1")).thenReturn(sampleApp);
        mockMvc.perform(put("/applications/employee/{employeeId}/submit-docs", "emp1"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("PENDING")));
    }

    @Test
    public void testGetApplicationFound() throws Exception {
        Mockito.when(appService.getApplication("emp1")).thenReturn(sampleApp);
        mockMvc.perform(get("/applications/employee/{employeeId}", "emp1"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Initial draft")));
    }

    @Test
    public void testGetApplicationNotFound() throws Exception {
        Mockito.when(appService.getApplication("emp1")).thenReturn(null);
        mockMvc.perform(get("/applications/employee/{employeeId}", "emp1"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetAllApplications() throws Exception {
        List<ApplicationWorkFlow> allApps = Collections.singletonList(sampleApp);
        Mockito.when(appService.getAllApplications()).thenReturn(allApps);
        mockMvc.perform(get("/applications"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Initial draft")));
    }

    @Test
    public void testUpdateApplication() throws Exception {
        UpdateApplicationRequest updateRequest = new UpdateApplicationRequest();
        updateRequest.setStatus("APPROVED");
        updateRequest.setComment("Approved by HR");
        updateRequest.setApplicationType("Onboarding");

        Mockito.when(appService.updateApplicationByEmployeeId(anyString(), anyString(), anyString(), anyString()))
                .thenReturn(sampleApp);

        mockMvc.perform(put("/applications/employee/hr/{employeeId}", "emp1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Initial draft")));
    }

    @TestConfiguration
    static class TestConfig {
        @Bean
        public ApplicationWorkFlowService applicationWorkFlowService() {
            return Mockito.mock(ApplicationWorkFlowService.class);
        }
    }
}