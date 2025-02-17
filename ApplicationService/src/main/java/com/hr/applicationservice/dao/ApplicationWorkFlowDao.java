package com.hr.applicationservice.dao;

import com.hr.applicationservice.domain.ApplicationWorkFlow;
import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class ApplicationWorkFlowDao {
    @PersistenceContext
    private EntityManager entityManager;

    // Query based on the primary key Long id
    public Optional<ApplicationWorkFlow> findById(Long id) {
        ApplicationWorkFlow app = entityManager.find(ApplicationWorkFlow.class, id);
        return Optional.ofNullable(app);
    }

    @Transactional
    public ApplicationWorkFlow save(ApplicationWorkFlow app) {
        if (app.getId() == null) {
            entityManager.persist(app);
            return app;
        } else {
            return entityManager.merge(app);
        }
    }

    // Query based on employeeId (String type)
    public Optional<ApplicationWorkFlow> findByEmployeeId(String employeeId) {
        try {
            ApplicationWorkFlow app = entityManager.createQuery(
                            "SELECT a FROM ApplicationWorkFlow a WHERE a.employeeId = :employeeId", ApplicationWorkFlow.class)
                    .setParameter("employeeId", employeeId)
                    .getSingleResult();
            return Optional.of(app);
        } catch (NoResultException e) {
            return Optional.empty();
        }
    }
    public List<ApplicationWorkFlow> findAllApplications() {
        return entityManager.createQuery(
                "SELECT a FROM ApplicationWorkFlow a", ApplicationWorkFlow.class
        ).getResultList();
    }
    @Transactional
    public ApplicationWorkFlow updateApplicationStatus(String employeeId, String newStatus) {

        Optional<ApplicationWorkFlow> optionalApp = findByEmployeeId(employeeId);
        if (optionalApp.isEmpty()) {
            throw new NoResultException("Application not found for employeeId: " + employeeId);
        }
        ApplicationWorkFlow app = optionalApp.get();

        app.setStatus(newStatus);

        return entityManager.merge(app);
    }
}
