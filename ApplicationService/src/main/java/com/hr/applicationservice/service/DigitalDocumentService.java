package com.hr.applicationservice.service;

import com.hr.applicationservice.dao.DigitalDocumentDao;
import com.hr.applicationservice.domain.DigitalDocument;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DigitalDocumentService {

    private final DigitalDocumentDao docDao;

    @Transactional
    public DigitalDocument saveDocument(DigitalDocument doc) {
        return docDao.save(doc);
    }

    public Optional<DigitalDocument> getDocument(Long id) {
        return docDao.findById(id);
    }
}
