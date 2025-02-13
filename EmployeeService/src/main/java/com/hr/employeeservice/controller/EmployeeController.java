package com.hr.employeeservice.controller;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.hr.employeeservice.service.EmployeeService;
import com.hr.employeeservice.service.S3Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

import java.util.Optional;

@RestController
@RequestMapping("/employees")
public class EmployeeController {

    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private S3Service s3Service;

    @PostMapping("/add")
    public Employee addEmployee(@RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    @GetMapping("/all")
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // ✅ GET Employee Profile (Temporary: Returns Employee with id == 1 Found)
    @GetMapping("/profile")
    public ResponseEntity<?> getEmployeeProfile() {
        Optional<Employee> employee = employeeService.getEmployeeById("1"); // Temporary logic
        if (employee.isPresent()) {
            return ResponseEntity.ok(employee.get()); // Return Employee object
        } else {
            return ResponseEntity.status(404).body("Employee not found"); // Return String, but ensure type consistency
        }
    }
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("Logout successful.");
    }
    @GetMapping("/{userId}")
    public ResponseEntity<?> getEmployeeById(@PathVariable String userId) {
        Optional<Employee> employee = employeeService.getEmployeeById(userId);
        if (employee.isPresent()) {
            return ResponseEntity.ok(employee.get()); // Return Employee object
        } else {
            return ResponseEntity.status(404).body("Employee not found"); // Return String, but ensure type consistency
        }
    }

    @GetMapping("/profile/{userID}")
    public ResponseEntity<?> getEmployeeProfile(@PathVariable String userID) {
        return employeeService.getEmployeeById(userID)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/profile/update/{userID}")
    public ResponseEntity<?> updateEmployeeProfile(@PathVariable String userID, @RequestBody Employee updatedEmployee) {
        Employee updated = employeeService.updateEmployee(userID, updatedEmployee);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/profile/{userID}/upload-photo")
    public ResponseEntity<String> uploadProfilePicture(@PathVariable String userID, @RequestParam("file") MultipartFile file) {
        try {
            String key = "profile-pictures/" + userID + "-" + file.getOriginalFilename();
            String fileUrl = s3Service.uploadFile(key, file);

            Employee employee = employeeService.getEmployeeById(userID)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));
            employee.setProfilePictureUrl(fileUrl);
            employeeService.updateEmployee(userID, employee);

            return ResponseEntity.ok("Profile picture uploaded successfully: " + fileUrl);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error uploading file: " + e.getMessage());
        }
    }
}
