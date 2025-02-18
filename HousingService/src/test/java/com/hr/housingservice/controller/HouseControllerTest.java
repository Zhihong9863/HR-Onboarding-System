package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.HouseController;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Service.HouseService;
import com.hr.housingservice.Service.LandlordService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(HouseController.class)
@Import(HouseControllerTest.MockConfig.class)
@AutoConfigureMockMvc(addFilters = false)
public class HouseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private HouseService houseService;

    @Autowired
    private LandlordService landlordService;

    @TestConfiguration
    static class MockConfig {
        @Bean
        public HouseService houseService() {
            return Mockito.mock(HouseService.class);
        }

        @Bean
        public LandlordService landlordService() {
            return Mockito.mock(LandlordService.class);
        }
    }

    @Test
    public void testGetHouse() throws Exception {
        House house = House.builder()
                .id(1)
                .address("123 Main St")
                .maxOccupant(5)
                .build();

        Mockito.when(houseService.getHouseById(1)).thenReturn(house);

        mockMvc.perform(get("/houses/{id}", 1))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.address").value("123 Main St"))
                .andExpect(jsonPath("$.maxOccupant").value(5));
    }

    @Test
    public void testAddHouse_success() throws Exception {
        House inputHouse = House.builder()
                .address("456 Elm St")
                .maxOccupant(4)
                .beds(2)
                .mattresses(2)
                .tables(1)
                .chairs(4)
                .landlordId(10)
                .build();

        Landlord landlord = new Landlord();
        landlord.setId(10);
        Mockito.when(landlordService.findById(10)).thenReturn(Optional.of(landlord));

        House savedHouse = House.builder()
                .id(100)
                .address("456 Elm St")
                .maxOccupant(4)
                .beds(2)
                .mattresses(2)
                .tables(1)
                .chairs(4)
                .build();
        Mockito.when(houseService.addHouse(ArgumentMatchers.any(House.class))).thenReturn(savedHouse);

        mockMvc.perform(post("/houses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputHouse)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.address").value("456 Elm St"));
    }

    @Test
    public void testGetAllHouses() throws Exception {
        House house1 = House.builder()
                .id(1)
                .address("123 Main St")
                .maxOccupant(5)
                .build();
        House house2 = House.builder()
                .id(2)
                .address("456 Elm St")
                .maxOccupant(4)
                .build();
        List<House> houses = Arrays.asList(house1, house2);

        Mockito.when(houseService.getAllHouses()).thenReturn(houses);

        mockMvc.perform(get("/houses"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[1].id").value(2));
    }

    @Test
    public void testDeleteHouse() throws Exception {
        int id = 1;
        Mockito.doNothing().when(houseService).deleteHouseById(id);

        mockMvc.perform(delete("/houses/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("House deleted successfully."));
    }

    @Test
    public void testGetAvailableHouses() throws Exception {
        List<Integer> availableHouseIds = Arrays.asList(1, 3, 5);
        Mockito.when(houseService.getNotFullHouseIds()).thenReturn(availableHouseIds);

        mockMvc.perform(get("/houses/available"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0]").value(1))
                .andExpect(jsonPath("$[1]").value(3))
                .andExpect(jsonPath("$[2]").value(5));
    }
}
