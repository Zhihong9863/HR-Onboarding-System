package com.hr.applicationservice.controller;

import com.hr.applicationservice.domain.ApplicationWorkFlow;
import com.hr.applicationservice.service.ApplicationWorkFlowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/applications")
@RequiredArgsConstructor
public class ApplicationWorkFlowController {

    private final ApplicationWorkFlowService appService;

    // Submit application interface
    @PostMapping
    public ResponseEntity<?> submitApplication(@RequestBody ApplicationWorkFlow application) {
        ApplicationWorkFlow savedApp = appService.submitApplication(application);
        return ResponseEntity.ok(savedApp);
    }

    /**
     * Update with employeeId
     * The front-end already has a sub in JWT, which allows for direct requests without the need
     * to check the database's self added ID again
     * The employee will only generate one onboarding application, which is more reasonable
     */
    @PutMapping("/employee/{employeeId}")
    public ResponseEntity<?> updateApplicationByEmployeeId(
            @PathVariable String employeeId,
            @RequestBody ApplicationWorkFlow updatedApp) {
        ApplicationWorkFlow result = appService.updateApplicationByEmployeeId(employeeId, updatedApp);
        return ResponseEntity.ok(result);
    }


    // Query application interface based on employee ID (String type)
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<?> getApplication(@PathVariable String employeeId) {
        ApplicationWorkFlow application = appService.getApplication(employeeId);
        if (application == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(application);
    }
}
