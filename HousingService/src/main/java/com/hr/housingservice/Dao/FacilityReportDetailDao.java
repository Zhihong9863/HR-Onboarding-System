package com.hr.housingservice.Dao;

import com.hr.housingservice.Entity.FacilityReportDetail;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
@Transactional
public class FacilityReportDetailDao {

    @PersistenceContext
    private EntityManager entityManager;

    public List<FacilityReportDetail> findAll() {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM FacilityReportDetail", FacilityReportDetail.class)
                .getResultList();
    }

    public Optional<FacilityReportDetail> findById(Integer id) {
        FacilityReportDetail detail = entityManager.find(FacilityReportDetail.class, id);
        return Optional.ofNullable(detail);
    }

    public FacilityReportDetail save(FacilityReportDetail detail) {
        entityManager.unwrap(Session.class).persist(detail);
        return detail;
    }

    public FacilityReportDetail update(FacilityReportDetail detail) {
        return entityManager.merge(detail);
    }

    public void deleteById(Integer id) {
        FacilityReportDetail detail = entityManager.find(FacilityReportDetail.class, id);
        if (detail != null) {
            entityManager.remove(detail);
        }
    }

    public List<FacilityReportDetail> findByFacilityReportId(Integer reportId) {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM FacilityReportDetail WHERE facilityReport.id = :reportId", FacilityReportDetail.class)
                .setParameter("reportId", reportId)
                .getResultList();
    }

    public boolean existsById(Integer id) {
        return findById(id).isPresent();
    }

    public void deleteAll() {
        entityManager.unwrap(Session.class)
                .createQuery("DELETE FROM FacilityReportDetail")
                .executeUpdate();
    }
}
