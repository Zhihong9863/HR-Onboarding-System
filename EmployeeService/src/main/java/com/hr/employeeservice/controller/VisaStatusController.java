package com.hr.employeeservice.controller;
import com.hr.employeeservice.domain.VisaDocument;
import com.hr.employeeservice.service.VisaStatusService;
import com.hr.employeeservice.service.S3Service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/employees/visa-status")
public class VisaStatusController {
  private static final Logger logger = LoggerFactory.getLogger(VisaStatusController.class);

  @Autowired
  private VisaStatusService visaStatusService;

  @Autowired
  private S3Service s3Service;

  @GetMapping("/{userId}")
  public ResponseEntity<?> getVisaDocuments(@PathVariable String userId) {
    logger.info("Received request to fetch visa documents for userId: {}", userId);

    if (userId == null || userId.trim().isEmpty()) {
      logger.error("User ID is missing or empty");
      return ResponseEntity.badRequest().body("User ID is required.");
    }
    try {
      List<VisaDocument> documents = visaStatusService.getVisaDocuments(userId);

      if (documents == null) {
        logger.error("Visa documents list is null for userId: {}", userId);
        return ResponseEntity.status(500).body("Error retrieving visa documents.");
      }

      if (documents.isEmpty()) {
        return ResponseEntity.ok(Collections.emptyList()); // ✅ Return an empty list instead of 404
      }

    logger.info("Fetched {} visa documents for userId: {}", documents.size(), userId);
    return ResponseEntity.ok(documents);
    } catch (Exception e) {
      logger.error("Exception while fetching visa documents for userId: {}", userId, e);
      return ResponseEntity.status(500).body("Internal server error: " + e.getMessage());
    }

  }

  @PostMapping("/upload/{userId}/{documentType}")
  public ResponseEntity<?> uploadVisaDocument(
          @PathVariable String userId,
          @PathVariable String documentType,
          @RequestParam("file") MultipartFile file) {

    logger.info("Received visa document upload request. UserID: {}, DocumentType: {}", userId, documentType);

    try {
      // Upload file and get the URL
      VisaDocument uploadedDoc = visaStatusService.uploadVisaDocument(userId, documentType, file);

      // Ensure file URL is not null
      if (uploadedDoc == null || uploadedDoc.getFileUrl() == null) {
        logger.error("File uploaded, but no URL returned. UserID: {}, DocumentType: {}", userId, documentType);
        return ResponseEntity.internalServerError().body(Map.of("error", "File upload successful, but no URL returned."));
      }

      // Log success
      logger.info("Visa document uploaded successfully. File URL: {}", uploadedDoc.getFileUrl());

      // Return response with file URL
      return ResponseEntity.ok(Map.of(
              "message", "Visa document uploaded successfully",
              "fileUrl", uploadedDoc.getFileUrl(),
              "documentType", documentType
      ));
    } catch (Exception e) {
      logger.error("Visa document upload failed. UserID: {}, DocumentType: {}, Error: {}", userId, documentType, e.getMessage());
      return ResponseEntity.internalServerError().body(Map.of("error", "File upload failed", "details", e.getMessage()));
    }
  }


  @GetMapping("/download/{userId}")
  public ResponseEntity<?> getDownloadUrl(@PathVariable String userId, @RequestParam("filePath") String filePath) {
    try{
      logger.info("Generating download link for user: {}, filePath: {}", userId, filePath);
      System.out.println("Download filePath: "+filePath);

      String fileKey = filePath;

      logger.info("Fetching download URL for fileKey: {}", fileKey);

      String downloadUrl = s3Service.generateDownloadUrl(fileKey);
      logger.info("Generated download URL: {}", downloadUrl);

      return ResponseEntity.ok().body(downloadUrl);

    } catch (Exception e) {
      return ResponseEntity.status(500).body("Error generating visaDocument" +
              " download link: " + e.getMessage());
    }

  }
}
