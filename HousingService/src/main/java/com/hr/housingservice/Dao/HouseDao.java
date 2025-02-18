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
        entityManager.flush();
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

    public List<Integer> findAllIds() {
        return entityManager.unwrap(Session.class)
                .createQuery("SELECT id FROM House", Integer.class)
                .getResultList();
    }

    public List<House> findByIds(List<Integer> ids) {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM House WHERE id IN :ids", House.class)
                .setParameter("ids", ids)
                .getResultList();
    }
}
