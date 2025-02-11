package com.hr.housingservice.Controller;

import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Service.HouseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/house")
public class HouseController {
    @Autowired
    private HouseService houseService;

    @GetMapping("/{id}")
    public House getHouse(@PathVariable int id) {
        return houseService.getHouseById(id);
    }

    @GetMapping("{id}/roommate")
    public List<List<String>> getRoommate(@PathVariable int id) {
        // call employee api to check.

        return new ArrayList<>();
    }


}
