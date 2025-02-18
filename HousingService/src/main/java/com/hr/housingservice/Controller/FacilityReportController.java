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
@RequestMapping("/houses/facility-reports")
@Tag(name = "Facility Report Controller", description = "API for managing facility reports")
public class FacilityReportController {


    private final FacilityReportService facilityReportService;
    @Autowired
    public FacilityReportController(FacilityReportService facilityReportService) {
        this.facilityReportService = facilityReportService;
    }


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

    @PatchMapping()
    @Operation(summary = "Update a facility report")
    public FacilityReport updateReportOnStatus(@RequestBody FacilityReport facilityReport) {
        return facilityReportService.updateReportOnStatus(facilityReport);
    }
}
