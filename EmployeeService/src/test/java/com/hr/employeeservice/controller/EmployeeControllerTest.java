package com.hr.employeeservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.repository.EmployeeRepository;
import com.hr.employeeservice.service.EmployeeService;
import com.hr.employeeservice.service.S3Service;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class EmployeeControllerTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private EmployeeService employeeService;

    @Mock
    private S3Service s3Service;

    @InjectMocks
    private EmployeeController employeeController;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper = new ObjectMapper();
    private Employee mockEmployee;

    @BeforeEach
    void setUp() {

        mockEmployee = Employee.builder()
                .id("mongoObjectId123")
                .employeeId("E123")
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@test.com")
                .dob(LocalDate.of(1990, 1, 1))
                .ssn("123-45-6789")
                .build();

        mockMvc = MockMvcBuilders.standaloneSetup(employeeController).build();
    }

    @Test
    void testGetAllEmployees_noPagination() throws Exception {
        List<Employee> employees = new ArrayList<>();
        employees.add(mockEmployee);

        Mockito.when(employeeRepository.findAll(any(Sort.class)))
                .thenReturn(employees);

        mockMvc.perform(get("/employees/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].employeeId").value("E123"))
                .andExpect(jsonPath("$[0].email").value("john.doe@test.com"));

        Mockito.verify(employeeRepository, Mockito.times(1))
                .findAll(any(Sort.class));
    }

    @Test
    void testGetEmployeeById_found() throws Exception {
        Mockito.when(employeeService.getEmployeeById("E123"))
                .thenReturn(Optional.of(mockEmployee));

        mockMvc.perform(get("/employees/E123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("E123"))
                .andExpect(jsonPath("$.firstName").value("John"));

        Mockito.verify(employeeService, Mockito.times(1)).getEmployeeById("E123");
    }

    @Test
    void testGetEmployeeById_notFound() throws Exception {
        Mockito.when(employeeService.getEmployeeById("E999"))
                .thenReturn(Optional.empty());

        mockMvc.perform(get("/employees/E999"))
                .andExpect(status().isNotFound());

        Mockito.verify(employeeService, Mockito.times(1)).getEmployeeById("E999");
    }

    @Test
    void testUpdateEmployeeProfile() throws Exception {
        Employee updatedEmployee = Employee.builder()
                .firstName("UpdatedFirstName")
                .build();

        Mockito.when(employeeService.updateEmployee(eq("E123"), any(Employee.class)))
                .thenReturn(Employee.builder()
                        .employeeId("E123")
                        .firstName("UpdatedFirstName")
                        .build()
                );

        String requestBody = objectMapper.writeValueAsString(updatedEmployee);

        mockMvc.perform(put("/employees/profile/update/E123")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("UpdatedFirstName"));

        Mockito.verify(employeeService, Mockito.times(1))
                .updateEmployee(eq("E123"), any(Employee.class));
    }

    @Test
    void testUploadProfilePicture() throws Exception {
        Mockito.when(s3Service.uploadFile(eq("E123"), any()))
                .thenReturn("https://s3.amazon.com/bucket/final/E123/pic.png");

        Mockito.when(employeeService.getEmployeeById("E123"))
                .thenReturn(Optional.of(mockEmployee));

        mockMvc.perform(multipart("/employees/profile/{employeeId}/upload-photo", "E123")
                        .file("file", "test-content".getBytes()))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        org.hamcrest.Matchers.containsString("Profile picture uploaded successfully")));

        Mockito.verify(s3Service, Mockito.times(1))
                .uploadFile(eq("E123"), any());
    }
}
