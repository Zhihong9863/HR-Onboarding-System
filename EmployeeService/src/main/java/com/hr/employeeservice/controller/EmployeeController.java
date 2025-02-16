package com.hr.employeeservice.controller;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import com.hr.employeeservice.service.EmployeeService;
import com.hr.employeeservice.service.S3Service;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/employees")
@Tag(name = "Employee API", description = "Operations related to Employee Management")
public class EmployeeController {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private S3Service s3Service;

    @Operation(summary = "Add a new employee", description = "Stores a new employee in the database.")
    @ApiResponse(responseCode = "200", description = "Employee successfully added")
    @PostMapping("/add")
    public Employee addEmployee(@RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    @Operation(summary = "Get all employees", description = "Fetches a list of all employees.")
    @ApiResponse(responseCode = "200", description = "List of employees returned")
    @GetMapping("/all")
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    /**
     * Initialize an employee record if not exists, otherwise return existing.
     */
    @PostMapping("/init/{employeeId}")
    public ResponseEntity<Employee> initEmployee(@PathVariable String employeeId) {
        Employee employee = employeeService.initEmployee(employeeId);
        return ResponseEntity.ok(employee);
    }

    /**
     * Get employee by employeeId (string sub).
     */
    @Operation(summary = "Get employee by employeeId", description = "Fetches an employee based on the provided employeeId.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee found"),
            @ApiResponse(responseCode = "404", description = "Employee not found")
    })
    @GetMapping("/{employeeId}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable String employeeId) {
        Optional<Employee> employee = employeeService.getEmployeeById(employeeId);
        return employee.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/names")
    public ResponseEntity<Map<String, String>> getEmployeeNamesByIds(@RequestBody Map<String, List<String>> requestBody) {
        List<String> employeeIds = requestBody.get("ids");

        if (employeeIds == null || employeeIds.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyMap());
        }

        Map<String, String> employeeNames = employeeService.getEmployeeNamesByIds(employeeIds);
        return ResponseEntity.ok(employeeNames);
    }



    /**
     * Get roommates by houseId
     */
    @GetMapping("/roommate/{houseId}")
    public ResponseEntity<?> getEmployeeByHouseId(@PathVariable String houseId) {
        List<Employee> roommates = employeeService.getRoommates(houseId);
        if (roommates.isEmpty()) {
            return ResponseEntity.status(404).body("Roommate not found");
        }
        return ResponseEntity.ok(roommates);
    }

    @GetMapping("/roommate")
    public ResponseEntity<Map<Integer, List<Employee>>> getEmployeesByHouseIds(
            @RequestParam("houseIds") String houseIds) {

        // Convert comma-separated string to List<Integer>
        List<Integer> houseIdList = Arrays.stream(houseIds.split(","))
                .map(Integer::parseInt)
                .collect(Collectors.toList());

        // Call service to get data
        Map<Integer, List<Employee>> response = employeeService.getRoommatesByHouseIds(houseIdList);

        return ResponseEntity.ok(response);
    }

    /**
     * Get employee profile by employeeId
     */
    @GetMapping("/profile/{employeeId}")
    public ResponseEntity<?> getEmployeeProfile(@PathVariable String employeeId) {
        return employeeService.getEmployeeById(employeeId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Update partial employee info
     */
    @PutMapping("/profile/update/{employeeId}")
    public ResponseEntity<?> updateEmployeeProfile(@PathVariable String employeeId,
                                                   @RequestBody Employee updatedEmployee) {
        Employee updated = employeeService.updateEmployee(employeeId, updatedEmployee);
        return ResponseEntity.ok(updated);
    }

    /**
     * Upload profile picture
     */
    @PostMapping("/profile/{employeeId}/upload-photo")
    public ResponseEntity<String> uploadProfilePicture(@PathVariable String employeeId,
                                                       @RequestParam("file") MultipartFile file) {
        try {
            String fileUrl = s3Service.uploadFile(employeeId, file);
            Employee employee = employeeService.getEmployeeById(employeeId)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));
            employee.setProfilePictureUrl(fileUrl);
            employeeService.updateEmployee(employeeId, employee);

            return ResponseEntity.ok("Profile picture uploaded successfully: " + fileUrl);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error uploading file: " + e.getMessage());
        }
    }

    /**
     * Upload any employee document (e.g. driver's license)
     */
    @PostMapping("/upload/{employeeId}")
    public ResponseEntity<?> uploadFile(@PathVariable String employeeId,
                                        @RequestParam("file") MultipartFile file) {
        try {
            String presignedUrl = employeeService.uploadDocument(employeeId, file);
            return ResponseEntity.ok(Map.of("message", "File uploaded successfully", "fileUrl", presignedUrl));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("File upload failed: " + e.getMessage());
        }
    }

    /**
     * Generate download link
     */
    @GetMapping("/download/{employeeId}/{fileName}")
    public ResponseEntity<?> getDownloadUrl(@PathVariable String employeeId,
                                            @PathVariable String fileName) {
        String fileKey = "users/" + employeeId + "/" + fileName;
        String downloadUrl = s3Service.generateDownloadUrl(fileKey);
        return ResponseEntity.ok(Map.of("downloadUrl", downloadUrl));
    }

    /**
     * Temporary logic: get profile of userId=1
     */
    @GetMapping("/profile")
    public ResponseEntity<Employee> getEmployeeProfileTemp() {
        return employeeService.getEmployeeById("1")
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Logout
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("Logout successful.");
    }
}
