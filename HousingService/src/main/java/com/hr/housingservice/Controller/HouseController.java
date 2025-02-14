package com.hr.housingservice.Controller;

import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Service.HouseService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/houses")
@Tag(name = "house Controller", description = "API for managing house")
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

        //given house id, get all employee with same house id.
        return new ArrayList<>();
    }


}
