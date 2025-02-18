package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.LandlordController;
import com.hr.housingservice.Entity.Landlord;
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
import java.util.Optional;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class LandlordControllerTest {

    private MockMvc mockMvc;

    @Mock
    private LandlordService landlordService;

    @InjectMocks
    private LandlordController landlordController;

    private ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    public void setup() {
        mockMvc = MockMvcBuilders.standaloneSetup(landlordController).build();
    }

    @Test
    public void testGetAllLandlords() throws Exception {
        String token = "sampleToken";
        Landlord landlord1 = Landlord.builder()
                .id(1)
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@example.com")
                .cellPhone("123456789")
                .build();
        Landlord landlord2 = Landlord.builder()
                .id(2)
                .firstName("Jane")
                .lastName("Smith")
                .email("jane.smith@example.com")
                .cellPhone("987654321")
                .build();
        when(landlordService.findAll(eq(token))).thenReturn(Arrays.asList(landlord1, landlord2));

        mockMvc.perform(get("/houses/landlord")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].firstName", is("John")))
                .andExpect(jsonPath("$[1].id", is(2)))
                .andExpect(jsonPath("$[1].firstName", is("Jane")));
    }

    @Test
    public void testGetLandlordById() throws Exception {
        Landlord landlord = Landlord.builder()
                .id(1)
                .firstName("John")
                .lastName("Doe")
                .email("john.doe@example.com")
                .cellPhone("123456789")
                .build();
        when(landlordService.findById(1)).thenReturn(Optional.of(landlord));

        mockMvc.perform(get("/houses/landlord/1"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.firstName", is("John")))
                .andExpect(jsonPath("$.lastName", is("Doe")));
    }

    @Test
    public void testCreateLandlord() throws Exception {
        Landlord inputLandlord = Landlord.builder()
                .firstName("Alice")
                .lastName("Wonderland")
                .email("alice@example.com")
                .cellPhone("111222333")
                .build();
        Landlord savedLandlord = Landlord.builder()
                .id(3)
                .firstName("Alice")
                .lastName("Wonderland")
                .email("alice@example.com")
                .cellPhone("111222333")
                .build();
        when(landlordService.save(any(Landlord.class))).thenReturn(savedLandlord);

        mockMvc.perform(post("/houses/landlord")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputLandlord)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(3)))
                .andExpect(jsonPath("$.firstName", is("Alice")));
    }

    @Test
    public void testUpdateLandlord() throws Exception {
        Landlord inputLandlord = Landlord.builder()
                .firstName("Bob")
                .lastName("Marley")
                .email("bob@example.com")
                .cellPhone("444555666")
                .build();
        Landlord updatedLandlord = Landlord.builder()
                .id(2)
                .firstName("Bob")
                .lastName("Marley")
                .email("bob@example.com")
                .cellPhone("444555666")
                .build();
        when(landlordService.update(eq(2), any(Landlord.class))).thenReturn(updatedLandlord);

        mockMvc.perform(put("/houses/landlord/2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputLandlord)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.firstName", is("Bob")))
                .andExpect(jsonPath("$.lastName", is("Marley")));
    }

    @Test
    public void testDeleteLandlord() throws Exception {
        mockMvc.perform(delete("/houses/landlord/1"))
                .andExpect(status().isOk());
    }
}
