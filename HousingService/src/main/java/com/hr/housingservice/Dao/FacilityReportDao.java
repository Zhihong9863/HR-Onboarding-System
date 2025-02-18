package com.hr.housingservice.Dao;

import com.hr.housingservice.Entity.FacilityReport;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
@Transactional
public class FacilityReportDao {

    @PersistenceContext
    private EntityManager entityManager;

    public List<FacilityReport> findAll() {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM FacilityReport", FacilityReport.class)
                .getResultList();
    }

    public Optional<FacilityReport> findById(Integer id) {
        FacilityReport facilityReport = entityManager.find(FacilityReport.class, id);
        return Optional.ofNullable(facilityReport);
    }

    public FacilityReport save(FacilityReport facilityReport) {
        entityManager.unwrap(Session.class).persist(facilityReport);
        return facilityReport;
    }



    public FacilityReport update(FacilityReport facilityReport) {
        return entityManager.merge(facilityReport);
    }

    public void deleteById(Integer id) {
        FacilityReport facilityReport = entityManager.find(FacilityReport.class, id);
        if (facilityReport != null) {
            entityManager.remove(facilityReport);
        }
    }

    public List<FacilityReport> findByFacilityId(Integer facilityId) {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM FacilityReport WHERE facility.id = :facilityId", FacilityReport.class)
                .setParameter("facilityId", facilityId)
                .getResultList();
    }

    public boolean existsById(Integer id) {
        return findById(id).isPresent();
    }

    public void deleteAll() {
        entityManager.unwrap(Session.class)
                .createQuery("DELETE FROM FacilityReport")
                .executeUpdate();
    }
}
