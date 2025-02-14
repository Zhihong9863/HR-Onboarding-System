package com.hr.applicationservice.service;

import com.hr.applicationservice.dao.ApplicationWorkFlowDao;
import com.hr.applicationservice.domain.ApplicationWorkFlow;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ApplicationWorkFlowService {

    private final ApplicationWorkFlowDao appDao;

    @Transactional
    public ApplicationWorkFlow submitApplication(ApplicationWorkFlow app) {
        app.setCreateDate(LocalDateTime.now());
        app.setLastModificationDate(LocalDateTime.now());
        app.setStatus("PENDING");
        return appDao.save(app);
    }

    @Transactional
    public ApplicationWorkFlow updateApplication(Long appId, ApplicationWorkFlow updatedApp) {
        ApplicationWorkFlow existingApp = appDao.findById(appId)
                .orElseThrow(() -> new RuntimeException("Application not found for id: " + appId));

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


    public ApplicationWorkFlow getApplication(String employeeId) {
        return appDao.findByEmployeeId(employeeId).orElse(null);
    }
}
