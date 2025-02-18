package com.hr.housingservice.service;


import com.hr.housingservice.Dao.FacilityDao;
import com.hr.housingservice.Dao.HouseDao;
import com.hr.housingservice.Entity.House;
import com.hr.housingservice.Service.HouseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HouseServiceTest {

    @Mock
    private HouseDao houseDao;

    @Mock
    private FacilityDao facilityDao;

    @InjectMocks
    private HouseService houseService;

    private House house;

    @BeforeEach
    void setUp() {
        house = House.builder()
                .id(1)
                .address("123 Main St")
                .maxOccupant(4)
                .beds(2)
                .mattresses(2)
                .tables(1)
                .chairs(4)
                .build();
    }

    @Test
    void getAllHouses_ShouldReturnHouseList() {
        when(houseDao.findAll()).thenReturn(List.of(house));

        List<House> houses = houseService.getAllHouses();

        assertFalse(houses.isEmpty());
        assertEquals(1, houses.size());
        verify(houseDao, times(1)).findAll();
    }

    @Test
    void getHouseById_ShouldReturnHouse_WhenFound() {
        when(houseDao.findById(1)).thenReturn(Optional.of(house));

        House foundHouse = houseService.getHouseById(1);

        assertNotNull(foundHouse);
        assertEquals(1, foundHouse.getId());
        verify(houseDao, times(1)).findById(1);
    }

    @Test
    void getHouseById_ShouldThrowException_WhenNotFound() {
        when(houseDao.findById(1)).thenReturn(Optional.empty());

        NoSuchElementException exception = assertThrows(NoSuchElementException.class, () -> {
            houseService.getHouseById(1);
        });

        assertEquals("House not found with id: 1", exception.getMessage());
        verify(houseDao, times(1)).findById(1);
    }


    @Test
    void addHouse_ShouldSaveHouseAndFacilities() {
        when(houseDao.save(any(House.class))).thenReturn(house);
        when(houseDao.findById(house.getId())).thenReturn(Optional.of(house));
        House savedHouse = houseService.addHouse(house);

        assertNotNull(savedHouse);
        assertEquals(1, savedHouse.getId());
        verify(houseDao, times(2)).save(any(House.class));
        verify(facilityDao, times(1)).saveAll(anyList());
    }

    @Test
    void deleteHouseById_ShouldCallDeleteById() {
        doNothing().when(houseDao).deleteById(1);

        houseService.deleteHouseById(1);

        verify(houseDao, times(1)).deleteById(1);
    }
}

