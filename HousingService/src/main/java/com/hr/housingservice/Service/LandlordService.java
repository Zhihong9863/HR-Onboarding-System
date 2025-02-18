package com.hr.housingservice.Service;
import com.hr.housingservice.Entity.*;
import com.hr.housingservice.Dao.LandlordDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class LandlordService {


    private final LandlordDao landlordDao;

    private final RestTemplate restTemplate;
    @Autowired
    public LandlordService(LandlordDao landlordDao, RestTemplate restTemplate) {
        this.landlordDao = landlordDao;
        this.restTemplate = restTemplate;
    }

    // add employee info to each house
    //
    public List<Landlord> findAll() {
        List<Landlord> landlords = landlordDao.findAll();

        // Collect all house IDs
        List<Integer> houseIds = landlords.stream()
                .flatMap(landlord -> landlord.getHouses().stream().map(House::getId))
                .toList();

        if (houseIds.isEmpty()) {
            return landlords;
        }

        // Call batch API to fetch employees for all houses
        String url = "http://localhost:8080/employees/roommate?houseIds=" +
                houseIds.stream().map(String::valueOf).collect(Collectors.joining(","));

        ResponseEntity<Map<Integer, List<Employee>>> response = restTemplate.exchange(
                url,
                org.springframework.http.HttpMethod.GET,
                null,
                new ParameterizedTypeReference<>() {}
        );

        Map<Integer, List<Employee>> houseEmployeesMap = Optional.ofNullable(response.getBody())
                .orElse(Collections.emptyMap());

        // Assign employees to each house
        // Sort FacilityReport by createDate
        for (Landlord landlord : landlords) {
            for (House house : landlord.getHouses()) {
                house.setEmployees(houseEmployeesMap.getOrDefault(house.getId(), Collections.emptyList()));
                for (Facility facility : house.getFacilities()) {
                    facility.getFacilityReports().sort(Comparator.comparing(FacilityReport::getCreateDate).reversed());
                    for (FacilityReport facilityReport : facility.getFacilityReports()) {
                        facilityReport.getReportDetails().sort(Comparator.comparing(FacilityReportDetail::getCreateDate).reversed());
                    }
                }
            }
        }

        return landlords;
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
