package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(SpringExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private S3Service s3Service;

    @InjectMocks
    private EmployeeService employeeService;

    private Employee mockEmployee;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        mockEmployee = Employee.builder()
                .id("mongoObjectId123")
                .employeeId("E123")
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@test.com")
                .dob(LocalDate.of(1990, 1, 1))
                .ssn("123-45-6789")
                .build();
    }

    @Test
    void testGetEmployeeById_found() {
        // given
        when(employeeRepository.findByEmployeeId("E123"))
                .thenReturn(Optional.of(mockEmployee));

        // when
        Optional<Employee> result = employeeService.getEmployeeById("E123");

        // then
        assertTrue(result.isPresent());
        assertEquals("E123", result.get().getEmployeeId());
        assertEquals("XXX-XX-6789", result.get().getSsn());

        verify(employeeRepository, times(1)).findByEmployeeId("E123");
    }

    @Test
    void testGetEmployeeById_notFound() {
        when(employeeRepository.findByEmployeeId("E999"))
                .thenReturn(Optional.empty());

        Optional<Employee> result = employeeService.getEmployeeById("E999");

        assertFalse(result.isPresent());
        verify(employeeRepository, times(1)).findByEmployeeId("E999");
    }

    @Test
    void testInitEmployee_whenExists() {

        when(employeeRepository.findByEmployeeId("E123"))
                .thenReturn(Optional.of(mockEmployee));

        Employee e = employeeService.initEmployee("E123");
        assertEquals("E123", e.getEmployeeId());
        verify(employeeRepository, times(1)).findByEmployeeId("E123");

        verify(employeeRepository, times(0)).save(ArgumentMatchers.any(Employee.class));
    }

    @Test
    void testInitEmployee_whenNotExists() {

        when(employeeRepository.findByEmployeeId("E123"))
                .thenReturn(Optional.empty());

        Employee newEmp = Employee.builder()
                .employeeId("E123")
                .build();
        when(employeeRepository.save(ArgumentMatchers.any(Employee.class)))
                .thenReturn(newEmp);

        Employee e = employeeService.initEmployee("E123");
        assertEquals("E123", e.getEmployeeId());

        verify(employeeRepository, times(1)).findByEmployeeId("E123");
        verify(employeeRepository, times(1)).save(ArgumentMatchers.any(Employee.class));
    }
}
