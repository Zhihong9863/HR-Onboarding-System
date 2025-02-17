package com.hr.employeeservice.client;

import com.hr.employeeservice.dto.DigitalDocumentDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * FeignClient for calling the Application-Service (port 8082)
 */
@FeignClient(name = "application-service", url = "http://localhost:8082")
public interface DigitalDocumentClient {

    /**
     * Corresponds to: POST /documents
     * Body: { "employeeId": "...", "title": "...", "path": "...", ... }
     */
    @PostMapping("/documents")
    DigitalDocumentDTO createDocument(@RequestBody DigitalDocumentDTO doc);
}
