package com.hr.applicationservice.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    // Test purpose: Simply return a string for other microservices to call
    @GetMapping("/application/hello")
    public String helloFromApplication() {
        return "Hello from ApplicationService!";
    }
}
