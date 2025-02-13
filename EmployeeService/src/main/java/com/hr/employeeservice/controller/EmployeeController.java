package com.hr.employeeservice.controller;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.hr.employeeservice.service.EmployeeService;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/employees")
@Tag(name = "Employee API", description = "Operations related to Employee Management")
public class EmployeeController {

    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private EmployeeService employeeService;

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

    @Operation(summary = "Get employee profile", description = "Fetches profile of the employee with ID 1 (temporary logic).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee profile found"),
            @ApiResponse(responseCode = "404", description = "Employee not found")
    })
    @GetMapping("/profile")
    public ResponseEntity<?> getEmployeeProfile() {
        Optional<Employee> employee = employeeService.getEmployeeById("1"); // Temporary logic
        if (employee.isPresent()) {
            return ResponseEntity.ok(employee.get());
        } else {
            return ResponseEntity.status(404).body("Employee not found");
        }
    }

    @Operation(summary = "Logout employee", description = "Logs out the current employee session.")
    @ApiResponse(responseCode = "200", description = "Logout successful")
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("Logout successful.");
    }


    @Operation(summary = "Get employee by userId", description = "Fetches an employee based on the provided userId.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Employee found"),
            @ApiResponse(responseCode = "404", description = "Employee not found")
    })
    @GetMapping("/{userId}")
    public ResponseEntity<?> getEmployeeById(@PathVariable String userId) {
        Optional<Employee> employee = employeeService.getEmployeeById(userId);
        if (employee.isPresent()) {
            return ResponseEntity.ok(employee.get());
        } else {
            return ResponseEntity.status(404).body("Employee not found");
        }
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

    @GetMapping("/{id}")
    public ResponseEntity<?> getEmployee(@PathVariable String id) {
        Optional<Employee> employee = employeeService.getEmployeeByUserId(id);
        if (employee.isPresent()) {
            return ResponseEntity.ok(employee.get());
        } else {
            return ResponseEntity.status(404).body("Employee not found");
        }
    }
}
