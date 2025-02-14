package com.hr.applicationservice.service;

import com.hr.applicationservice.client.EmployeeClient;
import com.hr.applicationservice.dto.EmployeeDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ApplicationService {
    private final EmployeeClient employeeClient;

    public EmployeeDTO fetchEmployeeDetails(String userId) {
        return employeeClient.getEmployeeById(userId);
    }
}