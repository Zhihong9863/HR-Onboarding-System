package com.hr.housingservice.Service;

import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Dao.HouseDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class HouseService {

    @Autowired
    private HouseDao houseDao;

    public List<House> getAllHouses() {
        return houseDao.findAll();
    }

    public House getHouseById(int id) {
        Optional<House> house = houseDao.findById(id);
        return house.orElse(null);
    }

    public House addHouse(House house) {
        return houseDao.save(house);
    }

    public House updateHouse(House house) {
        return houseDao.update(house);
    }

    public void deleteHouseById(int id) {
        houseDao.deleteById(id);
    }

    public List<House> getHousesByLandlordId(int landlordId) {
        return houseDao.findByLandlordId(landlordId);
    }

    public boolean houseExists(int id) {
        return houseDao.existsById(id);
    }

    public void deleteAllHouses() {
        houseDao.deleteAll();
    }
}
