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

  /**
   * GET endpoint to fetch all visa documents for a user.
   */
  @GetMapping("/{userId}")
  public ResponseEntity<?> getVisaDocuments(@PathVariable String userId) {
    logger.info("Received request to fetch visa documents for userId: {}", userId);
    if (userId == null || userId.trim().isEmpty()) {
      logger.error("User ID is missing or empty");
      return ResponseEntity.badRequest().body("User ID is required.");
    }
    try {
      List<VisaDocument> documents = visaStatusService.getVisaDocuments(userId);
      logger.info("Fetched {} visa documents for userId: {}", documents.size(), userId);
      return ResponseEntity.ok(documents);
    } catch (Exception e) {
      logger.error("Exception while fetching visa documents for userId: {}", userId, e);
      return ResponseEntity.status(500).body("Internal server error: " + e.getMessage());
    }
  }

  /**
   * POST endpoint for uploading a visa document.
   */
  @PostMapping("/upload/{userId}/{documentType}")
  public ResponseEntity<?> uploadVisaDocument(
          @PathVariable String userId,
          @PathVariable String documentType,
          @RequestParam("file") MultipartFile file) {
    logger.info("Received visa document upload request. UserID: {}, DocumentType: {}", userId, documentType);
    try {
      VisaDocument uploadedDoc = visaStatusService.uploadVisaDocument(userId, documentType, file);
      if (uploadedDoc == null || uploadedDoc.getFileUrl() == null) {
        logger.error("File uploaded, but no URL returned for UserID: {}, DocumentType: {}", userId, documentType);
        return ResponseEntity.internalServerError().body(Map.of("error", "File upload successful, but no URL returned."));
      }
      logger.info("Visa document uploaded successfully. File URL: {}", uploadedDoc.getFileUrl());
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

  /**
   * PUT endpoint for HR to update the status of a visa document.
   * The request body should contain:
   * {
   *    "status": "APPROVED" or "REJECTED",
   *    "hrFeedback": "Feedback message if rejected" (optional for approved)
   * }
   */
  @PutMapping("/{userId}/{documentType}")
  public ResponseEntity<?> updateVisaDocumentStatus(
          @PathVariable String userId,
          @PathVariable String documentType,
          @RequestBody Map<String, String> payload) {
    String newStatus = payload.get("status");
    String hrFeedback = payload.get("hrFeedback"); // Optional; required if status is REJECTED
    try {
      VisaDocument updatedDoc = visaStatusService.updateVisaDocumentStatus(userId, documentType, newStatus, hrFeedback);
      return ResponseEntity.ok(updatedDoc);
    } catch (Exception e) {
      logger.error("Error updating visa document status for userId: {}, documentType: {}. Error: {}", userId, documentType, e.getMessage());
      return ResponseEntity.status(500).body("Error updating visa document status: " + e.getMessage());
    }
  }

  /**
   * GET endpoint to fetch the visa workflow status for a user.
   * This returns the status of each required document (e.g., OPT Receipt, OPT EAD, etc.).
   */
  @GetMapping("/{userId}/workflow")
  public ResponseEntity<?> getVisaWorkflowStatus(@PathVariable String userId) {
    try {
      List<Map<String, String>> workflowStatus = visaStatusService.getVisaWorkflowStatus(userId);
      return ResponseEntity.ok(workflowStatus);
    } catch (Exception e) {
      logger.error("Error fetching visa workflow status for userId: {}. Error: {}", userId, e.getMessage());
      return ResponseEntity.status(500).body("Error fetching visa workflow status: " + e.getMessage());
    }
  }

  @GetMapping("/download/{userId}")
  public ResponseEntity<?> getDownloadUrl(@PathVariable String userId,
                                          @RequestParam("filePath") String filePath) {
    try {
      logger.info("Generating download link for user: {}, filePath: {}", userId, filePath);

      // The filePath is everything after ".com/" in the fileUrl, e.g. "visa-documents/user123/OPT Receipt/xxx.pdf"
      String fileKey = filePath;
      logger.info("Fetching download URL for fileKey: {}", fileKey);

      String downloadUrl = s3Service.generateDownloadUrl(fileKey);
      logger.info("Generated presigned URL: {}", downloadUrl);

      // Return JSON with "downloadUrl"
      return ResponseEntity.ok(Map.of("downloadUrl", downloadUrl));
    } catch (Exception e) {
      logger.error("Error generating visaDocument download link for user: {}, filePath: {}", userId, filePath, e);
      return ResponseEntity.status(500).body("Error generating visaDocument download link: " + e.getMessage());
    }
  }

  /**
   *   postman test for delete visa types
   */

  /**
   * DELETE endpoint: remove a specific documentType from the user's visaDocuments.
   * e.g. DELETE /employees/visa-status/{userId}/{documentType}
   */
  @DeleteMapping("/{userId}/{documentType}")
  public ResponseEntity<?> removeVisaDocument(
          @PathVariable String userId,
          @PathVariable String documentType
  ) {
    try {
      visaStatusService.removeVisaDocument(userId, documentType);
      return ResponseEntity.ok("Removed document type: " + documentType + " from userId: " + userId);
    } catch (Exception e) {
      return ResponseEntity.status(500).body("Error removing document: " + e.getMessage());
    }
  }

  /**
   * DELETE endpoint: remove ALL visa documents for this user.
   * e.g. DELETE /employees/visa-status/{userId}/all
   * http://localhost:8081/employees/visa-status/f1abe5a0-7071-70f1-da56-8043641cdaea/all
   */
  @DeleteMapping("/{userId}/all")
  public ResponseEntity<?> removeAllVisaDocuments(@PathVariable String userId) {
    try {
      visaStatusService.removeAllVisaDocuments(userId);
      return ResponseEntity.ok("Cleared all visa documents for userId: " + userId);
    } catch (Exception e) {
      return ResponseEntity.status(500).body("Error clearing all documents: " + e.getMessage());
    }
  }

}
