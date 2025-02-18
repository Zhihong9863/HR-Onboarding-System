package com.hr.applicationservice.client;

import com.hr.applicationservice.dto.VisaDocumentDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@FeignClient(name = "employee-service", url = "http://localhost:8081")
public interface VisaStatusClient {

    // Retrieve the visa workflow status for a given user.
    @GetMapping("/employees/visa-status/{userId}/workflow")
    List<Map<String, String>> getVisaWorkflowStatus(@PathVariable("userId") String userId);

    // Update a specific visa document status for a given user.
    @PutMapping("/employees/visa-status/{userId}/{documentType}")
    VisaDocumentDTO updateVisaDocumentStatus(@PathVariable("userId") String userId,
                                             @PathVariable("documentType") String documentType,
                                             @RequestBody Map<String, String> payload);


    @PutMapping("/employees")
    Object updateEmployeeHouse(@RequestParam("employeeId") String employeeId,
                               @RequestParam("houseId") Integer houseId);
}
