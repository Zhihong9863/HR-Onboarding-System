package com.hr.housingservice.Service;

import com.hr.housingservice.Entity.Facility;
import com.hr.housingservice.Repository.FacilityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FacilityService {
    @Autowired
    FacilityRepository facilityRepository;

    public List<Facility> getAllFacilities(){
        return facilityRepository.findAll();
    }

    public Facility getFacilityById(int id){
        return facilityRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Facility with id " + id + " not found."));
    }

}
