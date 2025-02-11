package com.hr.housingservice.Controller;

import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import com.hr.housingservice.Service.FacilityReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/facilityreport")
public class FacilityReportController {
    @Autowired
    FacilityReportService facilityReportService;

    @PostMapping
    public FacilityReport addFacilityReport(@RequestBody FacilityReport facilityReport) {
        return facilityReportService.addReport(facilityReport);
    }

    @GetMapping("/{id}")
    public FacilityReportWithAuthor getFacilityReport(@PathVariable int id) {
        return facilityReportService.findById(id);
    }



}
