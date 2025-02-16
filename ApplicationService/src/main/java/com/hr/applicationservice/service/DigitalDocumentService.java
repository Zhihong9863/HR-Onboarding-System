package com.hr.applicationservice.service;

import com.hr.applicationservice.dao.DigitalDocumentDao;
import com.hr.applicationservice.domain.DigitalDocument;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class DigitalDocumentService {

    private final DigitalDocumentDao docDao;

    public DigitalDocument saveDocument(DigitalDocument doc) {
        return docDao.save(doc);
    }

    public Optional<DigitalDocument> getDocument(Long id) {
        return docDao.findById(id);
    }

    /**
     * Retrieve all digital documents of the employee based on their employeeId
     */
    public List<DigitalDocument> getDocumentsByEmployeeId(String employeeId) {
        return docDao.findByEmployeeId(employeeId);
    }
}
