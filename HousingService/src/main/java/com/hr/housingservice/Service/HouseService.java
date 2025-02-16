package com.hr.housingservice.Service;

import com.hr.housingservice.Dao.FacilityDao;
import com.hr.housingservice.Entity.Facility;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Dao.HouseDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class HouseService {

    @Autowired
    private HouseDao houseDao;
    @Autowired
    private FacilityDao facilityDao;


    public List<House> getAllHouses() {
        return houseDao.findAll();
    }

    public House getHouseById(int id) {
        Optional<House> house = houseDao.findById(id);
        return house.orElse(null);
    }

    public House addHouse(House house) {
        House savedHouse = houseDao.save(house);

        Map<String, Integer> facilityMap = Map.of(
                "Bed", house.getBeds(),
                "Mattress", house.getMattresses(),
                "Table", house.getTables(),
                "Chair", house.getChairs()
        );

        List<Facility> facilities = facilityMap.entrySet().stream()
                .filter(entry -> entry.getValue() != null && entry.getValue() > 0)
                .map(entry -> Facility.builder()
                        .house(savedHouse)
                        .type(entry.getKey())
                        .description(entry.getKey() + " facility")
                        .quantity(entry.getValue())
                        .build())
                .toList();

        facilityDao.saveAll(facilities);

        House updatedHouse = houseDao.findById(savedHouse.getId()).orElseThrow();
        updatedHouse.getFacilities().addAll(facilities);

        return houseDao.save(updatedHouse);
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
