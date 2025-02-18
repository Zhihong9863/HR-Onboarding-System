package com.hr.housingservice.Controller;


import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Service.LandlordService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/houses/landlord")
@Tag(name = "landlord Controller", description = "API for managing landlord")
public class LandlordController {

    private final LandlordService landlordService;
    @Autowired
    public LandlordController(LandlordService landlordService) {
        this.landlordService = landlordService;
    }

    @GetMapping
    public List<Landlord> getAllLandlords() {
        return landlordService.findAll();
    }

    @GetMapping("/{id}")
    public Landlord getLandlordById(@PathVariable Integer id) {
        return landlordService.findById(id)
                .orElseThrow(() -> new RuntimeException("fail to find id: " + id + " landlord"));
    }

    @PostMapping
    public Landlord createLandlord(@RequestBody Landlord landlord) {
        return landlordService.save(landlord);
    }

    @PutMapping("/{id}")
    public Landlord updateLandlord(@PathVariable Integer id, @RequestBody Landlord landlord) {
        return landlordService.update(id, landlord);
    }

    @DeleteMapping("/{id}")
    public void deleteLandlord(@PathVariable Integer id) {
        landlordService.delete(id);
    }
}

