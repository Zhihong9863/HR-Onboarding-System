package com.hr.applicationservice.dao;

import com.hr.applicationservice.domain.ApplicationWorkFlow;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class ApplicationWorkFlowDao {
    @PersistenceContext
    private EntityManager entityManager;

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

    public Optional<ApplicationWorkFlow> findByEmployeeId(String employeeId) {
        ApplicationWorkFlow app = entityManager.createQuery(
                        "SELECT a FROM ApplicationWorkFlow a WHERE a.employeeId = :employeeId", ApplicationWorkFlow.class)
                .setParameter("employeeId", employeeId)
                .getResultStream()
                .findFirst()
                .orElse(null);
        return Optional.ofNullable(app);
    }
}
