package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.HouseController;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Service.HouseService;
import com.hr.housingservice.Service.LandlordService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class HouseControllerTest {

    private MockMvc mockMvc;

    @Mock
    private HouseService houseService;

    @Mock
    private LandlordService landlordService;

    @InjectMocks
    private HouseController houseController;

    private ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    public void setup() {
        mockMvc = MockMvcBuilders.standaloneSetup(houseController).build();
    }

    @Test
    public void testGetHouse() throws Exception {
        House dummyHouse = House.builder()
                .id(1)
                .address("123 Main St")
                .maxOccupant(4)
                .beds(2)
                .chairs(4)
                .build();

        when(houseService.getHouseById(1)).thenReturn(dummyHouse);

        mockMvc.perform(get("/houses/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.address", is("123 Main St")))
                .andExpect(jsonPath("$.maxOccupant", is(4)));
    }

    @Test
    public void testGetRoommate() throws Exception {
        mockMvc.perform(get("/houses/1/roommate"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", is(empty())));
    }

    @Test
    public void testAddHouse() throws Exception {
        House inputHouse = House.builder()
                .address("456 Park Ave")
                .maxOccupant(3)
                .landlordId(10)
                .beds(1)
                .mattresses(1)
                .tables(1)
                .chairs(2)
                .build();

        Landlord dummyLandlord = Landlord.builder()
                .id(10)
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@example.com")
                .cellPhone("123456789")
                .build();

        when(landlordService.findById(10)).thenReturn(Optional.of(dummyLandlord));

        House savedHouse = House.builder()
                .id(1)
                .address("456 Park Ave")
                .maxOccupant(3)
                .beds(1)
                .mattresses(1)
                .tables(1)
                .chairs(2)
                .landlord(dummyLandlord)
                .build();

        when(houseService.addHouse(any(House.class))).thenReturn(savedHouse);

        mockMvc.perform(post("/houses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputHouse)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.address", is("456 Park Ave")));
    }


    @Test
    public void testGetAllHouses() throws Exception {
        House house1 = House.builder().id(1).address("Address 1").maxOccupant(4).build();
        House house2 = House.builder().id(2).address("Address 2").maxOccupant(3).build();

        when(houseService.getAllHouses()).thenReturn(Arrays.asList(house1, house2));

        mockMvc.perform(get("/houses"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].address", is("Address 1")))
                .andExpect(jsonPath("$[1].id", is(2)))
                .andExpect(jsonPath("$[1].address", is("Address 2")));
    }

    @Test
    public void testDeleteHouse() throws Exception {
        Map<String, String> expectedResponse = new HashMap<>();
        expectedResponse.put("message", "House deleted successfully.");

        mockMvc.perform(delete("/houses/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.message", is("House deleted successfully.")));
    }


    @Test
    public void testGetAvailableHouses() throws Exception {
        String token = "sampleToken";
        when(houseService.getNotFullHouseIds(eq(token))).thenReturn(Arrays.asList(1, 3));

        mockMvc.perform(get("/houses/available")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$[0]", is(1)))
                .andExpect(jsonPath("$[1]", is(3)));
    }
}
