package com.hr.applicationservice.dao;

import com.hr.applicationservice.domain.DigitalDocument;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class DigitalDocumentDao {
    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public DigitalDocument save(DigitalDocument doc) {
        if (doc.getId() == null) {
            entityManager.persist(doc);
            return doc;
        } else {
            return entityManager.merge(doc);
        }
    }

    public Optional<DigitalDocument> findById(Long id) {
        DigitalDocument doc = entityManager.find(DigitalDocument.class, id);
        return Optional.ofNullable(doc);
    }
}
