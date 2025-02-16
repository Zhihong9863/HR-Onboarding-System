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

    public Facility save(Facility facility) {
        entityManager.unwrap(Session.class).persist(facility);
        return facility;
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

    public void deleteById(Integer id) {
        Facility facility = entityManager.find(Facility.class, id);
        if (facility != null) {
            entityManager.remove(facility);
        }
    }

    // Additional CRUD Methods
    public List<Facility> findByHouseId(Integer houseId) {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM Facility WHERE house.id = :houseId", Facility.class)
                .setParameter("houseId", houseId)
                .getResultList();
    }

    public boolean existsById(Integer id) {
        return findById(id).isPresent();
    }

    public void deleteAll() {
        entityManager.unwrap(Session.class)
                .createQuery("DELETE FROM Facility")
                .executeUpdate();
    }
}
