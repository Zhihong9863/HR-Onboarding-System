package com.hr.housingservice.Service;


import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Repository.LandlordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LandlordService {

    @Autowired
    private LandlordRepository landlordRepository;

    public List<Landlord> findAll() {
        return landlordRepository.findAll();
    }

    public Optional<Landlord> findById(Integer id) {
        return landlordRepository.findById(id);
    }

    public Landlord save(Landlord landlord) {
        return landlordRepository.save(landlord);
    }

    public Landlord update(Integer id, Landlord landlordDetails) {
        Landlord landlord = landlordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("fail to find id:  " + id + " landlord"));
        landlord.setFirstName(landlordDetails.getFirstName());
        landlord.setLastName(landlordDetails.getLastName());
        landlord.setEmail(landlordDetails.getEmail());
        landlord.setCellPhone(landlordDetails.getCellPhone());
        return landlordRepository.save(landlord);
    }

    public void delete(Integer id) {
        landlordRepository.deleteById(id);
    }
}

