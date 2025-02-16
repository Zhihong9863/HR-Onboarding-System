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

    // Create application record (first submission) with status DRAFT
    @PostMapping
    public ResponseEntity<?> submitApplication(@RequestBody ApplicationWorkFlow application) {
        ApplicationWorkFlow savedApp = appService.submitApplication(application);
        return ResponseEntity.ok(savedApp);
    }

    // Update application by employeeId
    @PutMapping("/employee/{employeeId}")
    public ResponseEntity<?> updateApplicationByEmployeeId(
            @PathVariable String employeeId,
            @RequestBody ApplicationWorkFlow updatedApp) {
        ApplicationWorkFlow result = appService.updateApplicationByEmployeeId(employeeId, updatedApp);
        return ResponseEntity.ok(result);
    }

    // Submit all documents: update status from DRAFT to PENDING
    @PutMapping("/employee/{employeeId}/submit-docs")
    public ResponseEntity<?> submitAllDocuments(@PathVariable String employeeId) {
        ApplicationWorkFlow updated = appService.submitAllDocuments(employeeId);
        return ResponseEntity.ok(updated);
    }

    // Get application by employeeId
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<?> getApplication(@PathVariable String employeeId) {
        ApplicationWorkFlow application = appService.getApplication(employeeId);
        if (application == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(application);
    }
}
