package com.hr.employeeservice.service;

//Retrieving visa documents
//Uploading documents
//Checking approval status
import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.VisaDocument;
import com.hr.employeeservice.repository.EmployeeRepository;
import com.hr.employeeservice.service.S3Service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
@Service
public class VisaStatusService {
  @Autowired
  private EmployeeRepository employeeRepository;
  private static final Logger logger = LoggerFactory.getLogger(VisaStatusService.class);


  @Autowired
  private S3Service s3Service;

  public List<VisaDocument> getVisaDocuments(String userId) {
    logger.info("Fetching visa documents for userId: {}", userId);

    try {
      Optional<Employee> optionalEmployee = employeeRepository.findByEmployeeId(userId);

      if (optionalEmployee.isEmpty()) {
        logger.error("Employee not found with userId: {}", userId);
        throw new RuntimeException("Employee not found.");
      }

// Extract the Employee object
      Employee employee = optionalEmployee.get();

      if (employee == null) {
        logger.error("No employee found with userId: {}", userId);
        return Collections.emptyList(); // Return empty list instead of null
      }

      List<VisaDocument> visaDocuments = employee.getVisaDocuments();

      if (visaDocuments == null) {
        logger.warn("No visa documents found for userId: {}", userId);
        return Collections.emptyList(); // Return empty list to prevent 500 error
      }

      return visaDocuments;
    } catch (Exception e) {
      logger.error("Error fetching visa documents for userId: {}", userId, e);
      throw new RuntimeException("Failed to retrieve visa documents.");
    }
  }

  public VisaDocument uploadVisaDocument(String userId, String documentType, MultipartFile file)
          throws IOException {
    logger.info("Uploading visa document for user: {}, documentType: {}", userId, documentType);

    // Construct correct file key (path in S3)
//    String fileKey = "visa-documents/" + userId + "/" + documentType + "/" + file.getOriginalFilename();

    // Upload to S3
    String fileUrl = s3Service.uploadVisaFile(userId, file, documentType);
    logger.info("File uploaded successfully. FileURL: {}", fileUrl);
    System.out.println("FileURL:" + fileUrl);


    // Check if upload was successful
    if (fileUrl == null || fileUrl.isEmpty()) {
//      logger.error("S3 Upload failed. No URL returned for: {}", fileKey);
      throw new IOException("Failed to upload file to S3");
    }

    Optional<Employee> optionalEmployee = employeeRepository.findByEmployeeId(userId);

    if (optionalEmployee.isEmpty()) {
      logger.error("Employee not found with userId: {}", userId);
      throw new RuntimeException("Employee not found.");
    }

    // Extract the Employee object
    Employee employee = optionalEmployee.get();

    if (employee == null) {
      logger.error("Employee not found with userId: {}", userId);
      throw new RuntimeException("Employee not found.");
    }

    // Ensure `visaDocuments` array exists in MongoDB
    if (employee.getVisaDocuments() == null) {
      logger.warn("Creating visaDocuments array for userId: {}", userId);
      employee.setVisaDocuments(new ArrayList<>());
    }

    // Create new VisaDocument object
    VisaDocument visaDocument = new VisaDocument();
    visaDocument.setUserId(userId);
    visaDocument.setDocumentType(documentType);
    visaDocument.setFileUrl(fileUrl);
    visaDocument.setStatus("approved");  // Default status as approved
    visaDocument.setUploadDate(Instant.now());

    // Add new visa document to employee's visaDocuments list
    employee.getVisaDocuments().add(visaDocument);

    // Save updated employee document in MongoDB
    employeeRepository.save(employee);
    logger.info("Visa document uploaded and saved successfully for userId: {}", userId);

    return visaDocument;
  }


}
