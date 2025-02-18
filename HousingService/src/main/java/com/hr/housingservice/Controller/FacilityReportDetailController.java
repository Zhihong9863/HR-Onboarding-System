package com.hr.housingservice.Controller;

import com.hr.housingservice.Entity.FacilityReportDetail;
import com.hr.housingservice.Service.FacilityReportDetailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/houses/facility-report-details")
@Tag(name = "Facility Report Detail Controller", description = "API for managing facility report details")
public class FacilityReportDetailController {


    private final FacilityReportDetailService facilityReportDetailService;
    @Autowired
    public FacilityReportDetailController(FacilityReportDetailService facilityReportDetailService) {
        this.facilityReportDetailService = facilityReportDetailService;
    }

    // Get all FacilityReportDetails
    @GetMapping
    @Operation(summary = "Get all facility report details")
    public ResponseEntity<List<FacilityReportDetail>> getAllDetails() {
        List<FacilityReportDetail> details = facilityReportDetailService.getAllDetails();
        return new ResponseEntity<>(details, HttpStatus.OK);
    }

    // Get a FacilityReportDetail by ID
    @GetMapping("/{id}")
    @Operation(summary = "Get a facility report detail by ID")
    public ResponseEntity<FacilityReportDetail> getDetailById(@PathVariable int id) {
        FacilityReportDetail detail = facilityReportDetailService.getDetailById(id);
        return new ResponseEntity<>(detail, HttpStatus.OK);
    }

    // Create a new FacilityReportDetail
    @PostMapping
    @Operation(summary = "Add a new facility report detail")
    public ResponseEntity<FacilityReportDetail> createDetail(@RequestBody FacilityReportDetail detail) {
        FacilityReportDetail createdDetail = facilityReportDetailService.addDetail(detail);
        return new ResponseEntity<>(createdDetail, HttpStatus.CREATED);
    }

    // Update an existing FacilityReportDetail
    @PutMapping("/{id}")
    @Operation(summary = "Update a facility report detail by ID")
    public ResponseEntity<FacilityReportDetail> updateDetail(@PathVariable int id, @RequestBody FacilityReportDetail detail) {
        if (!facilityReportDetailService.detailExists(id)) {
            throw new RuntimeException("FacilityReportDetail with id " + id + " not found.");
        }
        detail.setId(id); // Ensure the ID matches the path variable
        FacilityReportDetail updatedDetail = facilityReportDetailService.updateDetail(detail);
        return new ResponseEntity<>(updatedDetail, HttpStatus.OK);
    }

    // Delete a FacilityReportDetail by ID
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a facility report detail by ID")
    public ResponseEntity<Void> deleteDetail(@PathVariable int id) {
        facilityReportDetailService.deleteDetailById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    // Get all FacilityReportDetails by FacilityReport ID
    @GetMapping("/report/{reportId}")
    @Operation(summary = "Get all facility report details by FacilityReport ID")
    public ResponseEntity<List<FacilityReportDetail>> getDetailsByReportId(@PathVariable int reportId) {
        List<FacilityReportDetail> details = facilityReportDetailService.getDetailsByReportId(reportId);
        return new ResponseEntity<>(details, HttpStatus.OK);
    }

    // Delete all FacilityReportDetails
    @DeleteMapping
    @Operation(summary = "Delete all facility report details")
    public ResponseEntity<Void> deleteAllDetails() {
        facilityReportDetailService.deleteAllDetails();
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @PatchMapping
    @Operation(summary = "partical Update a facility report detail by ID")
    public ResponseEntity<FacilityReportDetail> partialUpdateDetail(@RequestBody FacilityReportDetail detail) {
        if (!facilityReportDetailService.detailExists(detail.getId())) {
            throw new RuntimeException("FacilityReportDetail with id " + detail.getId() + " not found.");
        }
        facilityReportDetailService.patchDetail(detail.getId(),detail);
        return new ResponseEntity<>(detail, HttpStatus.OK);
    }
}