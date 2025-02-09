package com.hr.employeeservice.controller;

import com.hr.employeeservice.client.ApplicationServiceClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DemoController {

    private final ApplicationServiceClient applicationServiceClient;

    public DemoController(ApplicationServiceClient applicationServiceClient) {
        this.applicationServiceClient = applicationServiceClient;
    }

    @GetMapping("/employee/test-call")
    public String testCall() {

        // Call the/application/hello interface of the Application Service through Feign
        String response = applicationServiceClient.getHelloMessage();
        return "Response from remote: " + response;

    }
}
