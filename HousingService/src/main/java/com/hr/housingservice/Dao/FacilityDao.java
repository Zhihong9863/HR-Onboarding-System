package com.hr.housingservice.Dao;

import com.hr.housingservice.Entity.Facility;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
@Transactional
public class FacilityDao {

    @PersistenceContext
    private EntityManager entityManager;

    public List<Facility> findAll() {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM Facility", Facility.class)
                .getResultList();
    }

    public Optional<Facility> findById(Integer id) {
        Facility facility = entityManager.find(Facility.class, id);
        return Optional.ofNullable(facility);
    }


    public List<Facility> saveAll(List<Facility> facilities) {
        for (Facility facility : facilities) {
            entityManager.unwrap(Session.class).persist(facility);
        }
        return facilities;
    }

    public Facility update(Facility facility) {
        return entityManager.merge(facility);
    }


}
