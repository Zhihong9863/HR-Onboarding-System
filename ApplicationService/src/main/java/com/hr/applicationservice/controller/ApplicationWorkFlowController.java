package com.hr.applicationservice.controller;

import com.hr.applicationservice.client.HouseClient;
import com.hr.applicationservice.client.VisaStatusClient;
import com.hr.applicationservice.domain.ApplicationWorkFlow;
import com.hr.applicationservice.dto.UpdateApplicationRequest;
import com.hr.applicationservice.service.ApplicationWorkFlowService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/applications")
@RequiredArgsConstructor
public class ApplicationWorkFlowController {

    private final ApplicationWorkFlowService appService;
    @Autowired
    private HouseClient houseClient;

    @Autowired
    private VisaStatusClient visaStatusClient;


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
            @RequestBody ApplicationWorkFlow updatedApp,
            HttpServletRequest request) {

        ApplicationWorkFlow result = appService.updateApplicationByEmployeeId(employeeId, updatedApp);

        if ("PENDING".equals(result.getStatus())) {
            String authHeader = request.getHeader("Authorization");

            List<Integer> availableHouseIds = houseClient.getAvailableHouses(authHeader);

            if (availableHouseIds != null && !availableHouseIds.isEmpty()) {
                Integer selectedHouseId = availableHouseIds.get(0);
                Object employeeResponse = visaStatusClient.updateEmployeeHouse(employeeId, selectedHouseId);
            }
        }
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

    @GetMapping
    public ResponseEntity<?> getAllApplications() {
        List<ApplicationWorkFlow> allApps = appService.getAllApplications();
        return ResponseEntity.ok(allApps);
    }

    @PutMapping("/employee/hr/{employeeId}")
    public ResponseEntity<?> updateApplication(
            @PathVariable String employeeId,
            @RequestBody UpdateApplicationRequest updateRequest
    ) {

        ApplicationWorkFlow updatedApp = appService.updateApplicationByEmployeeId(
                employeeId,
                updateRequest.getStatus(),
                updateRequest.getComment(),
                updateRequest.getApplicationType()
        );
        return ResponseEntity.ok(updatedApp);
    }
}
