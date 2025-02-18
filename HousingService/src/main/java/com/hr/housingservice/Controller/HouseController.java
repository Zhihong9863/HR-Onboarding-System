package com.hr.housingservice.Controller;

import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Service.HouseService;
import com.hr.housingservice.Service.LandlordService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/houses")
@Tag(name = "house Controller", description = "API for managing house")
public class HouseController {

    private final HouseService houseService;
    private final LandlordService landlordService;
    @Autowired
    public HouseController(HouseService houseService, LandlordService landlordService) {
        this.houseService = houseService;
        this.landlordService = landlordService;
    }

    @GetMapping("/{id}")
    public House getHouse(@PathVariable int id) {
        return houseService.getHouseById(id);
    }

    @PostMapping
    public House addHouse(@RequestBody House house) {
        if (house.getLandlordId() == null) {
            throw new IllegalArgumentException("Landlord ID is required");
        }

        Landlord landlord = landlordService.findById(house.getLandlordId())
                .orElseThrow(() -> new IllegalArgumentException("Landlord not found"));

        house.setLandlord(landlord);
        return houseService.addHouse(house);
    }

    @GetMapping
    public List<House> getAllHouses() {
        return houseService.getAllHouses();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteHouse(@PathVariable int id) {
        houseService.deleteHouseById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "House deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/available")
    public List<Integer> getAvailableHouses() {
        return houseService.getNotFullHouseIds();
    }
}
