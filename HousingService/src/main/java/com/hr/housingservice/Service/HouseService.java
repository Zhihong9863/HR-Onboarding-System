package com.hr.housingservice.Service;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Repository.HouseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class HouseService {
    @Autowired
    private HouseRepository houseRepository;

    public List<House> getAllHouses() {
        return houseRepository.findAll();
    }

    public House getHouseById(int id) {
        Optional<House> house = houseRepository.findById(id);
        return house.orElse(null);
    }

    public House addHouse(House house) {
        return houseRepository.save(house);
    }

    public House updateHouse(House house) {
        return houseRepository.save(house);
    }

    public void deleteHouseById(int id) {
        houseRepository.deleteById(id);
    }


}
