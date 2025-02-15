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
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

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

    // =================== initEmployee method ===================
    /**
     * - Initialize (or occupy) to create an employee record:
     * - If there is already a record corresponding to userId in the database, return the record directly
     * - If it doesn't exist, create a new empty shell Employee that only contains the userId (and the fields you want to fill in by default)
     */
    @PostMapping("/init/{userID}")
    public ResponseEntity<Employee> initEmployee(@PathVariable String userID) {
        // 这里也可以让前端传一些初始字段过来，如果需要的话，再用 @RequestBody Employee partialEmployee
        Employee employee = employeeService.initEmployee(userID);
        return ResponseEntity.ok(employee);
    }
    // ============================================================

    @Operation(summary = "Get employee by userId", description = "Fetches an employee based on the provided userId.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee found"),
            @ApiResponse(responseCode = "404", description = "Employee not found")
    })
    @GetMapping("/{userId}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable String userId) {
        Optional<Employee> employee = employeeService.getEmployeeById(userId);
        return employee.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Get roommates by houseId", description = "Fetches all employees living in the same house.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Roommates list returned"),
            @ApiResponse(responseCode = "404", description = "No roommates found")
    })
    @GetMapping("/roommate/{houseId}")
    public ResponseEntity<?> getEmployeeByHouseId(@PathVariable String houseId) {
        List<EmployeeNamePhoneDTO> roommates = employeeService.getRoommates(houseId);
        if (roommates.isEmpty()) {
            return ResponseEntity.status(404).body("Roommate not found");
        }
        return ResponseEntity.ok(roommates);
    }

    @GetMapping("/profile/{userID}")
    public ResponseEntity<?> getEmployeeProfile(@PathVariable String userID) {
        return employeeService.getEmployeeById(userID)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile/update/{userID}")
    public ResponseEntity<?> updateEmployeeProfile(@PathVariable String userID, @RequestBody Employee updatedEmployee) {
        Employee updated = employeeService.updateEmployee(userID, updatedEmployee);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/profile/{userID}/upload-photo")
    public ResponseEntity<String> uploadProfilePicture(@PathVariable String userID, @RequestParam("file") MultipartFile file) {
        try {
            String fileUrl = s3Service.uploadFile(userID, file);
            Employee employee = employeeService.getEmployeeById(userID)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));
            employee.setProfilePictureUrl(fileUrl);
            employeeService.updateEmployee(userID, employee);
            return ResponseEntity.ok("Profile picture uploaded successfully: " + fileUrl);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error uploading file: " + e.getMessage());
        }
    }

    // Upload employee document interface (such as driver's license, etc.)
    @PostMapping("/upload/{userID}")
    public ResponseEntity<?> uploadFile(@PathVariable String userID, @RequestParam("file") MultipartFile file) {
        try {
            String presignedUrl = employeeService.uploadDocument(userID, file);
            return ResponseEntity.ok(Map.of("message", "File uploaded successfully", "fileUrl", presignedUrl));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("File upload failed: " + e.getMessage());
        }
    }

    // Generate download link interface
    @GetMapping("/download/{userID}/{fileName}")
    public ResponseEntity<?> getDownloadUrl(@PathVariable String userID, @PathVariable String fileName) {
        String fileKey = "users/" + userID + "/" + fileName;
        String downloadUrl = s3Service.generateDownloadUrl(fileKey);
        return ResponseEntity.ok(Map.of("downloadUrl", downloadUrl));
    }

    @Operation(summary = "Get employee profile (temporary logic)", description = "Fetches profile of the employee with ID '1'.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee profile found"),
            @ApiResponse(responseCode = "404", description = "Employee not found")
    })
    @GetMapping("/profile")
    public ResponseEntity<Employee> getEmployeeProfileTemp() {

        Optional<Employee> employee = employeeService.getEmployeeById("1");
        return employee.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Logout employee", description = "Logs out the current employee session.")
    @ApiResponse(responseCode = "200", description = "Logout successful")
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("Logout successful.");
    }
}
