package com.hr.housingservice.Service;

import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Dao.LandlordDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class LandlordService {

    @Autowired
    private LandlordDao landlordDao;

    public List<Landlord> findAll() {
        return landlordDao.findAll();
    }

    public Optional<Landlord> findById(Integer id) {
        return landlordDao.findById(id);
    }

    public Landlord save(Landlord landlord) {
        return landlordDao.save(landlord);
    }

    public Landlord update(Integer id, Landlord landlordDetails) {
        Landlord landlord = landlordDao.findById(id)
                .orElseThrow(() -> new RuntimeException("Fail to find id: " + id + " landlord"));

        landlord.setFirstName(landlordDetails.getFirstName());
        landlord.setLastName(landlordDetails.getLastName());
        landlord.setEmail(landlordDetails.getEmail());
        landlord.setCellPhone(landlordDetails.getCellPhone());

        return landlordDao.update(landlord);
    }

    public void delete(Integer id) {
        landlordDao.deleteById(id);
    }
}
