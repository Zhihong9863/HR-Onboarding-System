package com.hr.applicationservice.controller;

import com.hr.applicationservice.domain.DigitalDocument;
import com.hr.applicationservice.service.DigitalDocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
public class DigitalDocumentController {

    private final DigitalDocumentService docService;

    @PostMapping
    public ResponseEntity<?> saveDocument(@RequestBody DigitalDocument document) {
        DigitalDocument savedDoc = docService.saveDocument(document);
        return ResponseEntity.ok(savedDoc);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDocument(@PathVariable Long id) {
        return docService.getDocument(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
