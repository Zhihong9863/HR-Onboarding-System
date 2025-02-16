package com.hr.applicationservice.controller;

import com.hr.applicationservice.domain.DigitalDocument;
import com.hr.applicationservice.service.DigitalDocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
public class DigitalDocumentController {

    private final DigitalDocumentService docService;

    /**
     * Create or update a digital document record
     */
    @PostMapping
    public ResponseEntity<?> saveDocument(@RequestBody DigitalDocument document) {
        // e.g. { "employeeId": "e10b8530-4001-7064-c5fd-0342d3e8dccf", "title":"OPT Receipt", ... }
        if (document.getEmployeeId() == null || document.getEmployeeId().isEmpty()) {
            return ResponseEntity.badRequest().body("employeeId is required");
        }
        DigitalDocument savedDoc = docService.saveDocument(document);
        return ResponseEntity.ok(savedDoc);
    }

    /**
     * Search based on document ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getDocument(@PathVariable Long id) {
        return docService.getDocument(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Query all documents of the employee based on their employeeId
     */
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<?> getDocumentsByEmployee(@PathVariable String employeeId) {
        List<DigitalDocument> docs = docService.getDocumentsByEmployeeId(employeeId);
        return ResponseEntity.ok(docs);
    }
}
