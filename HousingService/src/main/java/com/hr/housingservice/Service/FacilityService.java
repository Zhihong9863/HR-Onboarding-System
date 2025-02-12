package com.hr.housingservice.Service;

import com.hr.housingservice.Entity.Facility;
import com.hr.housingservice.Dao.FacilityDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class FacilityService {

    @Autowired
    private FacilityDao facilityDao;

    public List<Facility> getAllFacilities() {
        return facilityDao.findAll();
    }

    public Facility getFacilityById(int id) {
        return facilityDao.findById(id)
                .orElseThrow(() -> new RuntimeException("Facility with id " + id + " not found."));
    }

    public Facility addFacility(Facility facility) {
        return facilityDao.save(facility);
    }

    public Facility updateFacility(Facility facility) {
        return facilityDao.update(facility);
    }

    public void deleteFacilityById(int id) {
        facilityDao.deleteById(id);
    }

    public List<Facility> getFacilitiesByHouseId(int houseId) {
        return facilityDao.findByHouseId(houseId);
    }

    public boolean facilityExists(int id) {
        return facilityDao.existsById(id);
    }

    public void deleteAllFacilities() {
        facilityDao.deleteAll();
    }
}
