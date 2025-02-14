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

    // Submit application
    @PostMapping
    public ResponseEntity<?> submitApplication(@RequestBody ApplicationWorkFlow application) {
        ApplicationWorkFlow savedApp = appService.submitApplication(application);
        return ResponseEntity.ok(savedApp);
    }

    // Update application (such as HR review or user resubmitting modified application)
    @PutMapping("/{appId}")
    public ResponseEntity<?> updateApplication(@PathVariable Long appId, @RequestBody ApplicationWorkFlow application) {
        ApplicationWorkFlow updatedApp = appService.updateApplication(appId, application);
        return ResponseEntity.ok(updatedApp);
    }


    // Get application status
    @GetMapping("/{employeeId}")
    public ResponseEntity<?> getApplication(@PathVariable String employeeId) {
        ApplicationWorkFlow application = appService.getApplication(employeeId);
        if (application == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(application);
    }
}
