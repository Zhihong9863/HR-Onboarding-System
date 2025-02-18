package com.hr.housingservice.service;

import com.hr.housingservice.Dao.LandlordDao;
import com.hr.housingservice.Entity.Employee;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Entity.Landlord;
import com.hr.housingservice.Service.LandlordService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class LandlordServiceTest {

    @Mock
    private LandlordDao landlordDao;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private LandlordService landlordService;

    private Landlord landlord;

    @BeforeEach
    void setUp() {
        House house = House.builder()
                .id(1)
                .address("123 Main St")
                .maxOccupant(4)
                .beds(2)
                .mattresses(2)
                .tables(1)
                .chairs(4)
                .employees(Collections.emptyList())
                .build();

        landlord = Landlord.builder()
                .id(1)
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .cellPhone("1234567890")
                .houses(List.of(house))
                .build();
    }

    @Test
    void testFindAll_WithNoHouseIds() {
        Landlord landlordWithoutHouses = Landlord.builder()
                .id(2)
                .firstName("Alice")
                .lastName("Wonder")
                .email("alice@example.com")
                .cellPhone("1112223333")
                .houses(Collections.emptyList())
                .build();

        when(landlordDao.findAll()).thenReturn(List.of(landlordWithoutHouses));

        List<Landlord> result = landlordService.findAll("token");
        assertEquals(1, result.size());
        verify(restTemplate, never()).exchange(anyString(), any(HttpMethod.class), any(), any(ParameterizedTypeReference.class));
    }

    @Test
    void testFindAll_WithHouseIds() {
        House houseWithFacilities = House.builder()
                .id(1)
                .address("123 Main St")
                .maxOccupant(4)
                .beds(2)
                .mattresses(2)
                .tables(1)
                .chairs(4)
                .facilities(Collections.emptyList())
                .build();

        Landlord landlordWithHouse = Landlord.builder()
                .id(1)
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .cellPhone("1234567890")
                .houses(List.of(houseWithFacilities))
                .build();

        when(landlordDao.findAll()).thenReturn(List.of(landlordWithHouse));

        ResponseEntity<Map<Integer, List<Employee>>> responseEntity =
                ResponseEntity.ok(Collections.emptyMap());

        when(restTemplate.exchange(
                anyString(),
                eq(HttpMethod.GET),
                any(HttpEntity.class),
                ArgumentMatchers.<ParameterizedTypeReference<Map<Integer, List<Employee>>>>any()
        )).thenReturn(responseEntity);

        List<Landlord> result = landlordService.findAll("token");
        assertEquals(1, result.size());
        assertNotNull(result.get(0).getHouses());
        result.get(0).getHouses().forEach(h -> assertNotNull(h.getEmployees()));
    }



    @Test
    void testFindById_Found() {
        when(landlordDao.findById(1)).thenReturn(Optional.of(landlord));

        Optional<Landlord> found = landlordService.findById(1);
        assertTrue(found.isPresent());
        assertEquals("John", found.get().getFirstName());
    }

    @Test
    void testFindById_NotFound() {
        when(landlordDao.findById(1)).thenReturn(Optional.empty());
        Optional<Landlord> found = landlordService.findById(1);
        assertFalse(found.isPresent());
    }

    @Test
    void testSave() {
        when(landlordDao.save(ArgumentMatchers.any(Landlord.class))).thenReturn(landlord);

        Landlord saved = landlordService.save(landlord);
        assertNotNull(saved);
        assertEquals(1, saved.getId());
        verify(landlordDao, times(1)).save(landlord);
    }

    @Test
    void testUpdate() {
        Landlord updateDetails = Landlord.builder()
                .firstName("Bob")
                .lastName("Builder")
                .email("bob@example.com")
                .cellPhone("2223334444")
                .build();

        when(landlordDao.findById(1)).thenReturn(Optional.of(landlord));
        when(landlordDao.update(ArgumentMatchers.any(Landlord.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Landlord updated = landlordService.update(1, updateDetails);
        assertEquals("Bob", updated.getFirstName());
        assertEquals("Builder", updated.getLastName());
        assertEquals("bob@example.com", updated.getEmail());
        verify(landlordDao, times(1)).findById(1);
        verify(landlordDao, times(1)).update(landlord);
    }

    @Test
    void testDelete() {
        doNothing().when(landlordDao).deleteById(1);
        landlordService.delete(1);
        verify(landlordDao, times(1)).deleteById(1);
    }
}