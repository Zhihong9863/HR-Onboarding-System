package com.hr.housingservice.Service;

import com.hr.housingservice.Dao.FacilityDao;
import com.hr.housingservice.Entity.Employee;
import com.hr.housingservice.Entity.Facility;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Dao.HouseDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class HouseService {

    private final HouseDao houseDao;
    private final FacilityDao facilityDao;
    private final RestTemplate restTemplate;

    @Autowired
    public HouseService(HouseDao houseDao, FacilityDao facilityDao, RestTemplate restTemplate) {
        this.houseDao = houseDao;
        this.facilityDao = facilityDao;
        this.restTemplate = restTemplate;
    }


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

    public void deleteHouseById(int id) {
        houseDao.deleteById(id);
    }

    public List<Integer> getNotFullHouseIds(String token) {
        List<Integer> houseIds = houseDao.findAllIds();
        if (houseIds.isEmpty()) {
            return Collections.emptyList();
        }

        String url = "http://localhost:8080/employees/roommate?houseIds=" +
                houseIds.stream().map(String::valueOf).collect(Collectors.joining(","));

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.set("Content-Type", "application/json");

        HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

        ResponseEntity<Map<Integer, List<Employee>>> response = restTemplate.exchange(
                url,
                org.springframework.http.HttpMethod.GET,
                requestEntity,
                new ParameterizedTypeReference<>() {}
        );
        Map<Integer, List<Employee>> houseEmployeesMap = Optional.ofNullable(response.getBody())
                .orElse(Collections.emptyMap());

        List<House> houses = houseDao.findByIds(houseIds);

        return houses.stream()
                .filter(house -> houseEmployeesMap.getOrDefault(house.getId(), Collections.emptyList()).size() < house.getMaxOccupant())
                .map(House::getId)
                .toList();
    }
}
