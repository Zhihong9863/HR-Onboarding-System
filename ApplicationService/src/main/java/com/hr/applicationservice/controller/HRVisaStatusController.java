package com.hr.applicationservice.controller;

import com.hr.applicationservice.client.VisaStatusClient;
import com.hr.applicationservice.dto.VisaDocumentDTO;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/hr/visa-status")
@RequiredArgsConstructor
public class HRVisaStatusController {
    private static final Logger logger = LoggerFactory.getLogger(HRVisaStatusController.class);

    private final VisaStatusClient visaStatusClient;

    /**
     * HR endpoint to retrieve the visa workflow status for a given user.
     *
     * Example JSON response:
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
     *   ...
     * ]
     */
    @GetMapping("/{userId}/workflow")
    public ResponseEntity<?> getVisaWorkflowStatus(@PathVariable String userId) {
        logger.info("HR requests visa workflow status for userId: {}", userId);
        List<Map<String, String>> workflowStatus = visaStatusClient.getVisaWorkflowStatus(userId);
        return ResponseEntity.ok(workflowStatus);
    }

    /**
     * HR endpoint to update a visa document status for a given user.
     *
     * Example request payload:
     * {
     *    "status": "APPROVED"
     * }
     * or, if rejected:
     * {
     *    "status": "REJECTED",
     *    "hrFeedback": "Document is blurry, please re-upload."
     * }
     *
     * Example JSON response:
     * {
     *    "userId": "user123",
     *    "documentType": "OPT Receipt",
     *    "fileUrl": "https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/xxx.pdf",
     *    "status": "APPROVED",
     *    "hrFeedback": "",
     *    "uploadDate": "2025-02-17T12:34:56Z"
     * }
     */
    @PutMapping("/{userId}/{documentType}")
    public ResponseEntity<?> updateVisaDocumentStatus(@PathVariable String userId,
                                                      @PathVariable String documentType,
                                                      @RequestBody Map<String, String> payload) {
        logger.info("HR updating visa document status for userId: {}, documentType: {}", userId, documentType);
        VisaDocumentDTO updatedDoc = visaStatusClient.updateVisaDocumentStatus(userId, documentType, payload);
        return ResponseEntity.ok(updatedDoc);
    }
}
