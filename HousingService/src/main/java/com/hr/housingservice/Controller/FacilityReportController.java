package com.hr.housingservice.Controller;

import com.hr.housingservice.Entity.FacilityReport;
import com.hr.housingservice.Entity.FacilityReportWithAuthor;
import com.hr.housingservice.Service.FacilityReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/houses/facilityreports")
@Tag(name = "Facility Report Controller", description = "API for managing facility reports")
public class FacilityReportController {

    @Autowired
    private FacilityReportService facilityReportService;

    @GetMapping
    @Operation(summary = "Get all facility reports")
    public List<FacilityReport> getAllReports() {
        return facilityReportService.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a facility report by ID")
    public FacilityReportWithAuthor getReportById(@PathVariable int id) {
        return facilityReportService.findById(id);
    }

    @PostMapping
    @Operation(summary = "Add a new facility report")
    public FacilityReport addReport(@RequestBody FacilityReport facilityReport) {
        return facilityReportService.addReport(facilityReport);
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Update a facility report")
    public FacilityReport updateReport(@PathVariable int id, @RequestParam String status) {
        return facilityReportService.updateReportOnStatus(id, status);
    }
}
