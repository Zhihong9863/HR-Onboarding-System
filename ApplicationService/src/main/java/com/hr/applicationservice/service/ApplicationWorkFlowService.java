package com.hr.applicationservice.service;

import com.hr.applicationservice.dao.ApplicationWorkFlowDao;
import com.hr.applicationservice.domain.ApplicationWorkFlow;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationWorkFlowService {

    private final ApplicationWorkFlowDao appDao;

    @Transactional
    public ApplicationWorkFlow submitApplication(ApplicationWorkFlow app) {
        // First time form submission => set status to DRAFT
        app.setCreateDate(LocalDateTime.now());
        app.setLastModificationDate(LocalDateTime.now());
        app.setStatus("DRAFT");
        return appDao.save(app);
    }

    @Transactional
    public ApplicationWorkFlow updateApplicationByEmployeeId(String employeeId, ApplicationWorkFlow updatedApp) {
        ApplicationWorkFlow existingApp = appDao.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Application not found for employeeId: " + employeeId));
        if (updatedApp.getStatus() != null) {
            existingApp.setStatus(updatedApp.getStatus());
        }
        if (updatedApp.getComment() != null) {
            existingApp.setComment(updatedApp.getComment());
        }
        existingApp.setLastModificationDate(LocalDateTime.now());
        if (updatedApp.getApplicationType() != null) {
            existingApp.setApplicationType(updatedApp.getApplicationType());
        }
        return appDao.save(existingApp);
    }

    @Transactional
    public ApplicationWorkFlow submitAllDocuments(String employeeId) {
        ApplicationWorkFlow existingApp = appDao.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Application not found for employeeId: " + employeeId));
        // When user clicks "Submit All", change status to PENDING
        existingApp.setStatus("PENDING");
        existingApp.setLastModificationDate(LocalDateTime.now());
        return appDao.save(existingApp);
    }

    public ApplicationWorkFlow getApplication(String employeeId) {
        return appDao.findByEmployeeId(employeeId).orElse(null);
    }

    public List<ApplicationWorkFlow> getAllApplications() {
        return appDao.findAllApplications();
    }

    @Transactional
    public ApplicationWorkFlow updateApplicationByEmployeeId(
            String employeeId,
            String newStatus,
            String newComment,
            String newApplicationType
    ) {
        ApplicationWorkFlow existingApp = appDao.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Application not found for employeeId: " + employeeId));

        if (newStatus != null) {
            existingApp.setStatus(newStatus);
        }

        if (newComment != null) {
            existingApp.setComment(newComment);
        }
        if (newApplicationType != null) {
            existingApp.setApplicationType(newApplicationType);
        }

        existingApp.setLastModificationDate(LocalDateTime.now());

        return appDao.save(existingApp);
    }
}
