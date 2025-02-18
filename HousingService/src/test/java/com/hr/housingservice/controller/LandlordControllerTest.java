package com.hr.housingservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.housingservice.Controller.LandlordController;
import com.hr.housingservice.Entity.Landlord;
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
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(LandlordController.class)
@Import(LandlordControllerTest.MockConfig.class)
@AutoConfigureMockMvc(addFilters = false)
public class LandlordControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LandlordService landlordService;

    @TestConfiguration
    static class MockConfig {
        @Bean
        public LandlordService landlordService() {
            return Mockito.mock(LandlordService.class);
        }
    }

    @Test
    void testGetAllLandlords() throws Exception {
        Landlord landlord1 = Landlord.builder()
                .id(1)
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .cellPhone("1234567890")
                .houses(Collections.emptyList())
                .build();
        Landlord landlord2 = Landlord.builder()
                .id(2)
                .firstName("Jane")
                .lastName("Smith")
                .email("jane@example.com")
                .cellPhone("0987654321")
                .houses(Collections.emptyList())
                .build();

        when(landlordService.findAll()).thenReturn(List.of(landlord1, landlord2));

        mockMvc.perform(get("/houses/landlord"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].firstName", is("John")))
                .andExpect(jsonPath("$[1].id", is(2)))
                .andExpect(jsonPath("$[1].firstName", is("Jane")));
    }

    @Test
    void testGetLandlordById_Found() throws Exception {
        Landlord landlord = Landlord.builder()
                .id(1)
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .cellPhone("1234567890")
                .houses(Collections.emptyList())
                .build();

        when(landlordService.findById(1)).thenReturn(Optional.of(landlord));

        mockMvc.perform(get("/houses/landlord/{id}", 1))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.firstName", is("John")));
    }

    @Test
    void testCreateLandlord() throws Exception {
        Landlord input = Landlord.builder()
                .firstName("Alice")
                .lastName("Wonder")
                .email("alice@example.com")
                .cellPhone("1112223333")
                .build();

        Landlord saved = Landlord.builder()
                .id(100)
                .firstName("Alice")
                .lastName("Wonder")
                .email("alice@example.com")
                .cellPhone("1112223333")
                .build();

        when(landlordService.save(ArgumentMatchers.any(Landlord.class))).thenReturn(saved);

        mockMvc.perform(post("/houses/landlord")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(100)))
                .andExpect(jsonPath("$.firstName", is("Alice")));
    }

    @Test
    void testUpdateLandlord() throws Exception {
        Landlord updated = Landlord.builder()
                .id(1)
                .firstName("Bob")
                .lastName("Builder")
                .email("bob@example.com")
                .cellPhone("2223334444")
                .build();

        when(landlordService.update(1, updated)).thenReturn(updated);

        mockMvc.perform(put("/houses/landlord/{id}", 1)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.firstName", is("Bob")));
    }

    @Test
    void testDeleteLandlord() throws Exception {
        doNothing().when(landlordService).delete(1);

        mockMvc.perform(delete("/houses/landlord/{id}", 1))
                .andExpect(status().isOk());

        verify(landlordService).delete(1);
    }
}
