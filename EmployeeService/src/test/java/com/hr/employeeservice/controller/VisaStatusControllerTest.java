package com.hr.employeeservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.employeeservice.domain.VisaDocument;
import com.hr.employeeservice.service.S3Service;
import com.hr.employeeservice.service.VisaStatusService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class VisaStatusControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private VisaStatusService visaStatusService;

    @Mock
    private S3Service s3Service;

    @InjectMocks
    private VisaStatusController visaStatusController;

    private VisaDocument sampleVisaDoc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(visaStatusController).build();

        sampleVisaDoc = VisaDocument.builder()
                .userId("user123")
                .documentType("OPT Receipt")
                .fileUrl("https://bucket.s3.region.amazonaws.com/visa-documents/user123/OPT Receipt/sample.pdf")
                .status("PENDING")
                .hrFeedback("")
                .uploadDate(Instant.now())
                .build();
    }

    @Test
    void testGetVisaDocuments_success() throws Exception {
        List<VisaDocument> docList = new ArrayList<>();
        docList.add(sampleVisaDoc);

        Mockito.when(visaStatusService.getVisaDocuments("user123"))
                .thenReturn(docList);

        mockMvc.perform(get("/employees/visa-status/user123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].userId").value("user123"))
                .andExpect(jsonPath("$[0].documentType").value("OPT Receipt"));

        Mockito.verify(visaStatusService).getVisaDocuments("user123");
    }

    @Test
    void testGetVisaDocuments_missingUserId() throws Exception {
        // 当 userId 为空时，接口会返回 BadRequest
        mockMvc.perform(get("/employees/visa-status/  "))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testUploadVisaDocument_success() throws Exception {

        MockMultipartFile file = new MockMultipartFile("file", "sample.pdf",
                MediaType.APPLICATION_PDF_VALUE, "dummy content".getBytes());

        Mockito.when(visaStatusService.uploadVisaDocument(eq("user123"), eq("OPT Receipt"), any()))
                .thenReturn(sampleVisaDoc);

        mockMvc.perform(multipart("/employees/visa-status/upload/user123/OPT Receipt")
                        .file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileUrl").value(containsString("visa-documents/user123/OPT Receipt")))
                .andExpect(jsonPath("$.documentType").value("OPT Receipt"));

        Mockito.verify(visaStatusService).uploadVisaDocument(eq("user123"), eq("OPT Receipt"), any());
    }

    @Test
    void testUpdateVisaDocumentStatus_success() throws Exception {
        Map<String, String> payload = Map.of(
                "status", "APPROVED",
                "hrFeedback", ""
        );

        VisaDocument updatedDoc = VisaDocument.builder()
                .userId("user123")
                .documentType("OPT Receipt")
                .fileUrl(sampleVisaDoc.getFileUrl())
                .status("APPROVED")
                .hrFeedback("")
                .uploadDate(Instant.now())
                .build();

        Mockito.when(visaStatusService.updateVisaDocumentStatus(eq("user123"), eq("OPT Receipt"),
                eq("APPROVED"), eq(""))).thenReturn(updatedDoc);

        mockMvc.perform(put("/employees/visa-status/user123/OPT Receipt")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        Mockito.verify(visaStatusService)
                .updateVisaDocumentStatus(eq("user123"), eq("OPT Receipt"), eq("APPROVED"), eq(""));
    }

    @Test
    void testGetVisaWorkflowStatus_success() throws Exception {

        List<Map<String, String>> workflowStatus = List.of(
                Map.of("documentType", "OPT Receipt", "status", "PENDING", "fileUrl", sampleVisaDoc.getFileUrl(), "hrFeedback", ""),
                Map.of("documentType", "OPT EAD", "status", "NOT_UPLOADED", "fileUrl", "", "hrFeedback", "")
        );
        Mockito.when(visaStatusService.getVisaWorkflowStatus("user123"))
                .thenReturn(workflowStatus);

        mockMvc.perform(get("/employees/visa-status/user123/workflow"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].documentType").value("OPT Receipt"))
                .andExpect(jsonPath("$[1].status").value("NOT_UPLOADED"));

        Mockito.verify(visaStatusService).getVisaWorkflowStatus("user123");
    }

    @Test
    void testGetDownloadUrl_success() throws Exception {
        String filePath = "visa-documents/user123/OPT Receipt/sample.pdf";
        String downloadUrl = "https://s3.amazon.com/bucket/final/user123/sample.pdf";
        Mockito.when(s3Service.generateDownloadUrl(eq(filePath))).thenReturn(downloadUrl);

        mockMvc.perform(get("/employees/visa-status/download/user123")
                        .param("filePath", filePath))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.downloadUrl").value(downloadUrl));

        Mockito.verify(s3Service).generateDownloadUrl(eq(filePath));
    }

    @Test
    void testRemoveVisaDocument_success() throws Exception {

        Mockito.doNothing().when(visaStatusService).removeVisaDocument("user123", "OPT Receipt");

        mockMvc.perform(delete("/employees/visa-status/user123/OPT Receipt"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Removed document type: OPT Receipt")));

        Mockito.verify(visaStatusService).removeVisaDocument("user123", "OPT Receipt");
    }

    @Test
    void testRemoveAllVisaDocuments_success() throws Exception {
        Mockito.doNothing().when(visaStatusService).removeAllVisaDocuments("user123");

        mockMvc.perform(delete("/employees/visa-status/user123/all"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Cleared all visa documents for userId: user123")));

        Mockito.verify(visaStatusService).removeAllVisaDocuments("user123");
    }
}
