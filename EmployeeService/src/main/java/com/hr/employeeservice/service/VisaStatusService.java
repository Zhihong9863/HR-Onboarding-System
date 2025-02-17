package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.VisaDocument;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.*;

@Service
public class VisaStatusService {

  @Autowired
  private EmployeeRepository employeeRepository;

  private static final Logger logger = LoggerFactory.getLogger(VisaStatusService.class);

  @Autowired
  private S3Service s3Service;

  /**
   * Retrieves the list of visa documents associated with a given user.
   *
   * @param userId The ID of the user.
   * @return A List of VisaDocument objects.
   *
   * Example JSON return when no documents exist:
   * []
   *
   * Example JSON return when a document exists:
   * [
   *   {
   *     "userId": "user123",
   *     "documentType": "OPT Receipt",
   *     "fileUrl": "https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/xxx.pdf",
   *     "status": "PENDING",
   *     "hrFeedback": "",
   *     "uploadDate": "2025-02-17T12:34:56Z"
   *   }
   * ]
   *
   * @throws RuntimeException if the employee is not found.
   */
  public List<VisaDocument> getVisaDocuments(String userId) {
    Optional<Employee> optionalEmployee = employeeRepository.findByEmployeeId(userId);
    if (optionalEmployee.isEmpty()) {
      throw new RuntimeException("Employee not found with userId: " + userId);
    }
    Employee employee = optionalEmployee.get();
    return employee.getVisaDocuments() != null ? employee.getVisaDocuments() : Collections.emptyList();
  }

  /**
   * Uploads a visa document file for a given user and document type.
   * The file is uploaded to S3 and a new VisaDocument record is created with an initial status of "PENDING".
   * Update the original record directly when re-uploading
   * Keeping the same document object (with the same ID) allows for direct updating of fields such as fileURL,
   * status, and uploadDate in existing records upon detecting the same documentType
   *
   * @param userId The ID of the user.
   * @param documentType The type of the document (e.g., "OPT Receipt", "OPT EAD").
   * @param file The file to be uploaded.
   * @return The created VisaDocument object.
   *
   * Example JSON return:
   * {
   *   "userId": "user123",
   *   "documentType": "OPT Receipt",
   *   "fileUrl": "https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/xxx.pdf",
   *   "status": "PENDING",
   *   "hrFeedback": "",
   *   "uploadDate": "2025-02-17T12:34:56Z"
   * }
   *
   * @throws IOException if the file upload fails.
   * @throws RuntimeException if the employee is not found.
   */
  public VisaDocument uploadVisaDocument(String userId, String documentType, MultipartFile file)
          throws IOException {
    logger.info("Uploading visa document for user: {}, documentType: {}", userId, documentType);

    String fileUrl = s3Service.uploadVisaFile(userId, file, documentType);
    if (fileUrl == null || fileUrl.isEmpty()) {
      throw new IOException("Failed to upload file to S3");
    }

    Employee employee = employeeRepository.findByEmployeeId(userId)
            .orElseThrow(() -> new RuntimeException("Employee not found: " + userId));

    if (employee.getVisaDocuments() == null) {
      employee.setVisaDocuments(new ArrayList<>());
    }

    // Check if there are already records with the same documentType
    Optional<VisaDocument> existingDocOpt = employee.getVisaDocuments().stream()
            .filter(doc -> doc.getDocumentType().equalsIgnoreCase(documentType))
            .findFirst();

    if (existingDocOpt.isPresent()) {
      // Update original records
      VisaDocument existingDoc = existingDocOpt.get();
      existingDoc.setFileUrl(fileUrl);
      existingDoc.setStatus("PENDING");
      existingDoc.setHrFeedback(null); // Clear the reason for rejection before clearing
      existingDoc.setUploadDate(Instant.now());
    } else {

      VisaDocument newDoc = VisaDocument.builder()
              .userId(userId)
              .documentType(documentType)
              .fileUrl(fileUrl)
              .status("PENDING")
              .uploadDate(Instant.now())
              .build();
      employee.getVisaDocuments().add(newDoc);
    }

    employeeRepository.save(employee);

    return employee.getVisaDocuments().stream()
            .filter(doc -> doc.getDocumentType().equalsIgnoreCase(documentType))
            .findFirst()
            .orElseThrow();
  }


  /**
   * Updates the status of a specific visa document for a given user.
   * Searches for a document with the specified documentType that is currently in "PENDING" status,
   * and then updates its status. If the new status is "REJECTED", HR feedback is stored.
   *
   * @param userId The ID of the user.
   * @param documentType The type of the document to update.
   * @param newStatus The new status ("APPROVED" or "REJECTED").
   * @param hrFeedback HR feedback message (applicable if newStatus is "REJECTED").
   * @return The updated VisaDocument object.
   *
   * Example JSON return for approved document:
   * {
   *   "userId": "user123",
   *   "documentType": "OPT Receipt",
   *   "fileUrl": "https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/xxx.pdf",
   *   "status": "APPROVED",
   *   "hrFeedback": "",
   *   "uploadDate": "2025-02-17T12:34:56Z"
   * }
   *
   * Example JSON return for rejected document:
   * {
   *   "userId": "user123",
   *   "documentType": "OPT Receipt",
   *   "fileUrl": "https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/xxx.pdf",
   *   "status": "REJECTED",
   *   "hrFeedback": "Image is blurry, please upload a clearer copy.",
   *   "uploadDate": "2025-02-17T12:34:56Z"
   * }
   *
   * @throws RuntimeException if the employee or the pending document is not found.
   */
  public VisaDocument updateVisaDocumentStatus(String userId, String documentType, String newStatus, String hrFeedback) {
    Optional<Employee> optionalEmployee = employeeRepository.findByEmployeeId(userId);
    if (optionalEmployee.isEmpty()) {
      throw new RuntimeException("Employee not found with userId: " + userId);
    }
    Employee employee = optionalEmployee.get();
    List<VisaDocument> documents = employee.getVisaDocuments();
    if (documents == null || documents.isEmpty()) {
      throw new RuntimeException("No visa documents found for userId: " + userId);
    }
    Optional<VisaDocument> optDoc = documents.stream()
            .filter(doc -> doc.getDocumentType().equalsIgnoreCase(documentType) && doc.getStatus().equalsIgnoreCase("PENDING"))
            .findFirst();
    if (optDoc.isEmpty()) {
      throw new RuntimeException("No pending visa document found for type: " + documentType);
    }
    VisaDocument docToUpdate = optDoc.get();
    docToUpdate.setStatus(newStatus);
    if ("REJECTED".equalsIgnoreCase(newStatus)) {
      docToUpdate.setHrFeedback(hrFeedback);
    }
    employeeRepository.save(employee);
    logger.info("Visa document updated for userId: {}, documentType: {}. New status: {}", userId, documentType, newStatus);
    return docToUpdate;
  }

  /**
   * Retrieves the visa workflow status for a given user based on a fixed sequence of required documents.
   * The fixed sequence is defined as: "OPT Receipt", "OPT EAD", "I-983", "I-20", "OPT STEM Receipt", "OPT STEM EAD".
   *
   * For each document type in the sequence, the method checks whether the user's visaDocuments list contains
   * a document of that type. It then builds a Map for each type with the following keys:
   * - "documentType": The name of the document (e.g., "OPT Receipt").
   * - "status": The document status ("PENDING", "APPROVED", "REJECTED") if it exists, or "NOT_UPLOADED" if not.
   * - "fileUrl": The URL of the uploaded file if it exists, or an empty string otherwise.
   * - "hrFeedback": HR feedback if available, or an empty string otherwise.
   *
   * Example JSON return when no documents are uploaded:
   * [
   *   {
   *     "documentType": "OPT Receipt",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "OPT EAD",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "I-983",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "I-20",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "OPT STEM Receipt",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "OPT STEM EAD",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   }
   * ]
   *
   * Example JSON return when "OPT Receipt" has been uploaded with status "PENDING":
   * [
   *   {
   *     "documentType": "OPT Receipt",
   *     "status": "PENDING",
   *     "fileUrl": "https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/xxx.pdf",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "OPT EAD",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "I-983",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "I-20",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "OPT STEM Receipt",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   },
   *   {
   *     "documentType": "OPT STEM EAD",
   *     "status": "NOT_UPLOADED",
   *     "fileUrl": "",
   *     "hrFeedback": ""
   *   }
   * ]
   *
   * @param userId The ID of the user.
   * @return A List of Map objects representing the workflow status for each required document.
   * @throws RuntimeException if the employee is not found.
   */
  public List<Map<String, String>> getVisaWorkflowStatus(String userId) {
    Optional<Employee> optionalEmployee = employeeRepository.findByEmployeeId(userId);
    if (optionalEmployee.isEmpty()) {
      throw new RuntimeException("Employee not found with userId: " + userId);
    }
    Employee employee = optionalEmployee.get();
    List<VisaDocument> documents = employee.getVisaDocuments();
    List<String> sequence = List.of("OPT Receipt", "OPT EAD", "I-983", "I-20", "OPT STEM Receipt", "OPT STEM EAD");
    List<Map<String, String>> workflowStatus = new ArrayList<>();

    for (String docType : sequence) {
      Map<String, String> statusMap = new HashMap<>();
      statusMap.put("documentType", docType);
      Optional<VisaDocument> optDoc = (documents != null) ?
              documents.stream().filter(doc -> doc.getDocumentType().equalsIgnoreCase(docType)).findFirst()
              : Optional.empty();
      if (optDoc.isPresent()) {
        VisaDocument doc = optDoc.get();
        statusMap.put("status", doc.getStatus());
        statusMap.put("fileUrl", doc.getFileUrl());
        statusMap.put("hrFeedback", doc.getHrFeedback() != null ? doc.getHrFeedback() : "");
      } else {
        statusMap.put("status", "NOT_UPLOADED");
        statusMap.put("fileUrl", "");
        statusMap.put("hrFeedback", "");
      }
      workflowStatus.add(statusMap);
    }
    return workflowStatus;
  }

  /**
   * test use for delete or delete all document type fields, using them in postman
   */


  // 1) Delete specified documentType
  public void removeVisaDocument(String userId, String documentType) {
    Employee employee = employeeRepository.findByEmployeeId(userId)
            .orElseThrow(() -> new RuntimeException("Employee not found: " + userId));

    if (employee.getVisaDocuments() != null) {
      boolean removed = employee.getVisaDocuments().removeIf(
              doc -> doc.getDocumentType().equalsIgnoreCase(documentType)
      );
      if (removed) {
        logger.info("Removed documentType={} from userId={}", documentType, userId);
        employeeRepository.save(employee);
      } else {
        logger.warn("No document found with type={} for userId={}", documentType, userId);
      }
    }
  }

  // 2) Clear all visa documents
  public void removeAllVisaDocuments(String userId) {
    Employee employee = employeeRepository.findByEmployeeId(userId)
            .orElseThrow(() -> new RuntimeException("Employee not found: " + userId));

    if (employee.getVisaDocuments() != null && !employee.getVisaDocuments().isEmpty()) {
      employee.getVisaDocuments().clear();
      employeeRepository.save(employee);
      logger.info("Cleared all visa documents for userId={}", userId);
    } else {
      logger.warn("No visa documents to clear for userId={}", userId);
    }
  }

}



