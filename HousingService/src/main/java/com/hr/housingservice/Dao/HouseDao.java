package com.hr.housingservice.Dao;

import com.hr.housingservice.Entity.House;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
@Transactional
public class HouseDao {

    @PersistenceContext
    private EntityManager entityManager;

    public List<House> findAll() {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM House", House.class)
                .getResultList();
    }

    public Optional<House> findById(Integer id) {
        House house = entityManager.find(House.class, id);
        return Optional.ofNullable(house);
    }

    public House save(House house) {
        entityManager.unwrap(Session.class).persist(house);
        return house;
    }

    public House update(House house) {
        return entityManager.merge(house);
    }

    public void deleteById(Integer id) {
        House house = entityManager.find(House.class, id);
        if (house != null) {
            entityManager.remove(house);
        }
    }

    public List<House> findByLandlordId(Integer landlordId) {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM House WHERE landlord.id = :landlordId", House.class)
                .setParameter("landlordId", landlordId)
                .getResultList();
    }

    public boolean existsById(Integer id) {
        return findById(id).isPresent();
    }

    public void deleteAll() {
        entityManager.unwrap(Session.class)
                .createQuery("DELETE FROM House")
                .executeUpdate();
    }
}
