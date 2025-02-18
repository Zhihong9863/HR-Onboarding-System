// HouseClient.java
package com.hr.applicationservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import java.util.List;

@FeignClient(name = "house-service", url = "http://localhost:8083")
public interface HouseClient {

    @GetMapping("/houses/available")
    List<Integer> getAvailableHouses(@RequestHeader("Authorization") String authorization);
}
