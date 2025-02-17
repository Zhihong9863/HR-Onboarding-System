package com.hr.applicationservice.client;

import com.hr.applicationservice.dto.EmployeeDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "employee-service", url = "http://localhost:8081")
public interface EmployeeClient {

    @GetMapping("/employees/{userId}")
    EmployeeDTO getEmployeeById(@PathVariable("userId") String userId);

}