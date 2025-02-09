package com.hr.employeeservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

@FeignClient(name = "ApplicationService")

// For testing purposes: The name value here needs to be consistent with spring.app.name in application.yml
public interface ApplicationServiceClient {

    @GetMapping("/application/hello")
    String getHelloMessage();
}
