package com.hr.employeeservice.controller;

import com.hr.employeeservice.client.DigitalDocumentClient;
import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.dto.DigitalDocumentDTO;
import com.hr.employeeservice.dto.EmployeeVisaDTO;
import com.hr.employeeservice.dto.TempFileDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import com.hr.employeeservice.service.EmployeeService;
import com.hr.employeeservice.service.S3Service;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.services.s3.model.S3Object;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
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

    @Autowired
    private DigitalDocumentClient documentClient;

    @Operation(summary = "Add a new employee", description = "Stores a new employee in the database.")
    @ApiResponse(responseCode = "200", description = "Employee successfully added")
    @PostMapping("/add")
    public Employee addEmployee(@RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    @GetMapping("/all")
    public Object getAllEmployees(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(defaultValue = "lastName,asc") String sort) {

        Sort sorting = parseSort(sort);

        if (page != null && size != null) {
            Pageable pageable = PageRequest.of(page, size, sorting);
            return employeeRepository.findAll(pageable);
        } else {
            return employeeRepository.findAll(sorting);
        }
    }

    private Sort parseSort(String sortParam) {
        String[] params = sortParam.split(",");
        if (params.length < 2) {
            return Sort.by(Sort.Direction.ASC, sortParam);
        }
        return Sort.by(Sort.Direction.fromString(params[1]), params[0]);
    }

    /**
     * Initialize an employee record if not exists.
     */
    @PostMapping("/init/{employeeId}")
    public ResponseEntity<Employee> initEmployee(@PathVariable String employeeId) {
        Employee employee = employeeService.initEmployee(employeeId);
        return ResponseEntity.ok(employee);
    }

    /**
     * Get employee by employeeId.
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

        List<Integer> houseIdList = Arrays.stream(houseIds.split(","))
                .map(Integer::parseInt)
                .collect(Collectors.toList());

        Map<Integer, List<Employee>> response = employeeService.getRoommatesByHouseIds(houseIdList);
        return ResponseEntity.ok(response);
    }

    /**
     * Get employee profile by employeeId.
     */
    @GetMapping("/profile/{employeeId}")
    public ResponseEntity<?> getEmployeeProfile(@PathVariable String employeeId) {
        return employeeService.getEmployeeById(employeeId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/profile")
    public ResponseEntity<Employee> getEmployeeProfileTemp() {
        return employeeService.getEmployeeById("1")
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Update partial employee info.
     */
    @PutMapping("/profile/update/{employeeId}")
    public ResponseEntity<?> updateEmployeeProfile(@PathVariable String employeeId,
                                                   @RequestBody Employee updatedEmployee) {
        Employee updated = employeeService.updateEmployee(employeeId, updatedEmployee);
        return ResponseEntity.ok(updated);
    }

    /**
     * Upload profile picture.
     * (For profile picture, we upload directly to final folder.)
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
     * Upload any employee document (e.g. driver's license) to final folder.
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
     * Generate download link for a file in final folder.
     */
    @GetMapping("/download/{employeeId}/{fileName}")
    public ResponseEntity<?> getDownloadUrl(@PathVariable String employeeId,
                                            @PathVariable String fileName) {
        String fileKey = "final/" + employeeId + "/" + fileName;
        String downloadUrl = s3Service.generateDownloadUrl(fileKey);
        return ResponseEntity.ok(Map.of("downloadUrl", downloadUrl));
    }

    /**
     * Temporary endpoint: Upload file to S3 temp folder.
     * Called by the Form page.
     */
    @PostMapping("/{employeeId}/upload-temp")
    public ResponseEntity<?> uploadToTemp(@PathVariable String employeeId,
                                          @RequestParam("file") MultipartFile file) {
        try {
            String presignedUrl = s3Service.uploadToTemp(employeeId, file);
            return ResponseEntity.ok(Map.of("fileUrl", presignedUrl));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error uploading file to temp: " + e.getMessage());
        }
    }

    /**
     * Delete a file from S3 temp folder.
     * Front-end passes the full key (e.g. "temp/employeeId/filename").
     */
    @DeleteMapping("/{employeeId}/delete-temp")
    public ResponseEntity<?> deleteTempFile(@PathVariable String employeeId,
                                            @RequestParam("key") String key) {
        try {
            s3Service.deleteFile(key);
            return ResponseEntity.ok("Temp file deleted: " + key);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error deleting temp file: " + e.getMessage());
        }
    }

    /**
     * Move files from temp to final.
     * Called when user clicks "Submit All" on Documents page.
     * Accepts a list of objects with "tempKey" and "title".
     */
    @PostMapping("/{employeeId}/move-temp-to-final")
    public ResponseEntity<?> moveTempToFinal(@PathVariable String employeeId,
                                             @RequestBody List<Map<String, String>> tempFiles) {
        try {
            for (Map<String, String> fileInfo : tempFiles) {
                String tempKey = fileInfo.get("tempKey"); // e.g. "temp/employeeId/xxx.pdf"
                String title = fileInfo.get("title");       // e.g. "OPT Receipt"

                // Determine type based on front-end input or title keywords
                String type = fileInfo.get("type");
                if (type == null || type.isEmpty()) {
                    if (title.toLowerCase().contains("driver") ||
                            title.toLowerCase().contains("opt receipt") ||
                            title.toLowerCase().contains("opt ead") ||
                            title.toLowerCase().contains("i-983") ||
                            title.toLowerCase().contains("i-20") ||
                            title.toLowerCase().contains("stem receipt") ||
                            title.toLowerCase().contains("stem ead")) {
                        type = "Required";
                    } else {
                        type = "Other";
                    }
                }
                boolean isRequired = type.equals("Required");

                // 1) Build final key by replacing "temp/" with "final/"
                String finalKey = tempKey.replace("temp/", "final/");

                // 2) Move file in S3
                s3Service.moveFile(tempKey, finalKey);

                // 3) Determine a dynamic description based on file path or title
                String description;
                String lowerKey = tempKey.toLowerCase();
                if (lowerKey.contains("visa-documents")) {
                    description = "Visa document.";
                } else if (lowerKey.contains("profile")) {
                    description = "Profile document.";
                } else if (lowerKey.contains("opt")) {
                    description = "OPT-related document.";
                } else {
                    description = "Additional document.";
                }

                // 4) Create digital_document record via Feign call
                DigitalDocumentDTO doc = new DigitalDocumentDTO();
                doc.setEmployeeId(employeeId);
                doc.setTitle(title);
                doc.setPath(finalKey);
                doc.setDescription(description);
                doc.setIsRequired(isRequired);
                doc.setType(type);

                DigitalDocumentDTO saved = documentClient.createDocument(doc);
            }
            return ResponseEntity.ok("Files moved to final & records created successfully.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error moving files: " + e.getMessage());
        }
    }


    /**
     * List temporary objects in S3 for an employee.
     */
    @GetMapping("/{employeeId}/list-temp")
    public ResponseEntity<?> listTempObjects(@PathVariable String employeeId) {
        try {
            // 1) List objects with prefix 'temp/employeeId/' in S3
            String prefix = "temp/" + employeeId + "/";
            List<S3Object> objects = s3Service.listObjects(prefix);

            // 2) Convert S3Object into a simple DTO and return it to the frontend
            List<TempFileDTO> result = new ArrayList<>();
            for (S3Object obj : objects) {
                String key = obj.key(); // e.g. "temp/employeeId/xxx.pdf"
                // Generate a presigned URL for preview purposes
                String presignedUrl = s3Service.generateDownloadUrl(key);
                // Extract file name
                String fileName = key.substring(key.lastIndexOf('/') + 1);

                TempFileDTO dto = new TempFileDTO();
                dto.setKey(key);
                dto.setFileName(fileName);
                dto.setPresignedUrl(presignedUrl);
                dto.setSize(obj.size());
                dto.setLastModified(obj.lastModified());
                result.add(dto);
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error listing temp files: " + e.getMessage());
        }
    }

    //HR get employees who has vaild visa
    @GetMapping("/eligible-visas")
    public List<EmployeeVisaDTO> getEligibleEmployees() {
        return employeeService.getEligibleEmployees();
    }

    /**
     * Generate a presigned URL for a final file.
     * Verifies that the key is under final/{employeeId}/.
     */
    @GetMapping("/{employeeId}/presign")
    public ResponseEntity<?> getPresignedUrl(@PathVariable String employeeId,
                                             @RequestParam("key") String key) {
        // Verify if the key is final/{employeeId}/xxx
        if (!key.startsWith("final/" + employeeId + "/")) {
            return ResponseEntity.badRequest().body("Invalid key or mismatch employeeId");
        }
        String url = s3Service.generateDownloadUrl(key);
        return ResponseEntity.ok(Map.of("presignedUrl", url));
    }

    /**
     * Logout.
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("Logout successful.");
    }

    @PutMapping
    public ResponseEntity<?> updateEmployeeHouse(@RequestParam String employeeId,
                                            @RequestParam String houseId) {
        Optional<Employee> updatedEmployeeOpt = employeeService.getEmployeeById(employeeId);
        if (updatedEmployeeOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Employee updatedEmployee = updatedEmployeeOpt.get();
        updatedEmployee.setHouseId(houseId);
        employeeService.save(updatedEmployee);
        return ResponseEntity.ok(updatedEmployee);
    }
}
