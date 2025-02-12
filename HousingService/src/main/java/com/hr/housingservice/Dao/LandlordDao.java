package com.hr.housingservice.Dao;

import com.hr.housingservice.Entity.Landlord;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Repository
@Transactional
public class LandlordDao {

    @PersistenceContext
    private EntityManager entityManager;

    public List<Landlord> findAll() {
        return entityManager.unwrap(Session.class)
                .createQuery("FROM Landlord", Landlord.class)
                .getResultList();
    }

    public Optional<Landlord> findById(Integer id) {
        Landlord landlord = entityManager.find(Landlord.class, id);
        return Optional.ofNullable(landlord);
    }

    public Landlord save(Landlord landlord) {
        entityManager.unwrap(Session.class).persist(landlord);
        return landlord;
    }

    public Landlord update(Landlord landlord) {
        return entityManager.merge(landlord);
    }

    public void deleteById(Integer id) {
        Landlord landlord = entityManager.find(Landlord.class, id);
        if (landlord != null) {
            entityManager.remove(landlord);
        }
    }
}
