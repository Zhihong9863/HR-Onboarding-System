package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.EmployeeNamePhoneDTO;
import com.hr.employeeservice.dto.EmployeeVisaDTO;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private S3Service s3Service;

    private static final Set<String> VALID_VISA_TYPES = Set.of("F1", "OPT", "F1/OPT", "OPT STEM",
          "F1/OPT STEM", "H1B","F1(CPT/OPT)", "H1-B", "F1(OPT)", "F1(CPT)", "CPT");


    public Optional<Employee> getEmployeeByEmail(String email) {
        return employeeRepository.findByEmail(email);
    }

    public Optional<Employee> getFirstEmployee() {
        return employeeRepository.findAll().stream().findFirst();
    }

    /**
     * Find employee by employeeId and mask SSN for safety.
     */
    public Optional<Employee> getEmployeeById(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId).map(emp -> {
            if (emp.getSsn() != null && emp.getSsn().length() >= 9) {
                emp.setSsn("XXX-XX-" + emp.getSsn().substring(7));
            } else {
                emp.setSsn("XXX-XX-XXXX");
            }
            return emp;
        });
    }

    public Map<String, String> getEmployeeNamesByIds(List<String> employeeIds) {
        return employeeRepository.findByEmployeeIdIn(employeeIds).stream()
                .collect(Collectors.toMap(Employee::getEmployeeId, Employee::getPreferredName));
    }

    /**
     * Initialize an employee record if not exists.
     */
    public Employee initEmployee(String employeeId) {
        Optional<Employee> existing = employeeRepository.findByEmployeeId(employeeId);
        if (existing.isPresent()) {
            return existing.get();
        } else {
            Employee newEmp = new Employee();
            newEmp.setEmployeeId(employeeId);
            return employeeRepository.save(newEmp);
        }
    }

    /**
     * Update allowed fields of an employee, preserving SSN.
     */
    public Employee updateEmployee(String employeeId, Employee updatedEmployee) {
        Optional<Employee> existingOpt = employeeRepository.findByEmployeeId(employeeId);
        if (existingOpt.isEmpty()) {
            throw new RuntimeException("Employee not found with employeeId: " + employeeId);
        }
        Employee existing = existingOpt.get();

        updatedEmployee.setId(existing.getId());
        updatedEmployee.setEmployeeId(existing.getEmployeeId());

        existing.setFirstName(updatedEmployee.getFirstName());
        existing.setMiddleName(updatedEmployee.getMiddleName());
        existing.setLastName(updatedEmployee.getLastName());
        existing.setPreferredName(updatedEmployee.getPreferredName());
        existing.setEmail(updatedEmployee.getEmail());
        existing.setCellPhone(updatedEmployee.getCellPhone());
        existing.setAlternatePhone(updatedEmployee.getAlternatePhone());
        existing.setGender(updatedEmployee.getGender());
        existing.setDob(updatedEmployee.getDob());
        existing.setHouseId(updatedEmployee.getHouseId());
        existing.setDriverLicense(updatedEmployee.getDriverLicense());
        existing.setDriverLicenseExpiration(updatedEmployee.getDriverLicenseExpiration());
        existing.setStartDate(updatedEmployee.getStartDate());
        existing.setEndDate(updatedEmployee.getEndDate());
        existing.setProfilePictureUrl(updatedEmployee.getProfilePictureUrl());

        existing.setAddresses(updatedEmployee.getAddresses());
        existing.setContacts(updatedEmployee.getContacts());
        existing.setVisaStatuses(updatedEmployee.getVisaStatuses());
        existing.setPersonalDocuments(updatedEmployee.getPersonalDocuments());

        existing.setSsn(updatedEmployee.getSsn());

        return employeeRepository.save(existing);
    }

    /**
     * Upload file and add the presigned URL into personalDocuments
     */
    public String uploadDocument(String employeeId, MultipartFile file) throws IOException {
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));

        // if email exists，prefer email as file name，Otherwise, use employeeId
        String folderName = (employee.getEmail() != null && !employee.getEmail().isEmpty())
                ? employee.getEmail() : employeeId;

        String presignedUrl = s3Service.uploadFile(folderName, file);

        if (employee.getPersonalDocuments() == null) {
            employee.setPersonalDocuments(new ArrayList<>());
        }
        employee.getPersonalDocuments().add(presignedUrl);

        employeeRepository.save(employee);
        return presignedUrl;
    }

    /**
     * Get roommates by houseId
     */
    public List<Employee> getRoommates(String houseId) {
        return employeeRepository.findEmployeesByHouseId(houseId);
    }

    /**
     * Retrieve the corresponding employee list based on multiple houseIds and return it grouped by houseId (newly added teammates)
     */
    public Map<Integer, List<Employee>> getRoommatesByHouseIds(List<Integer> houseIds) {
        // Retrieve all employees for the given house IDs
        List<Employee> allEmployees = employeeRepository.findByHouseIdIn(houseIds.stream()
                .map(String::valueOf) // Convert Integer IDs to String
                .collect(Collectors.toList()));

        // Group employees by houseId
        return allEmployees.stream()
                .collect(Collectors.groupingBy(emp -> Integer.valueOf(emp.getHouseId())));
    }

    public List<EmployeeVisaDTO> getEligibleEmployees() {
        return employeeRepository.findAll()
                .stream()
                .filter(emp -> emp.getVisaStatuses() != null && emp.getVisaStatuses().size() >= 5)
                .filter(emp -> VALID_VISA_TYPES.contains(emp.getVisaStatuses().get(0))) // Visa Type Check
                .filter(emp -> "true".equalsIgnoreCase(emp.getVisaStatuses().get(1))) // Active Flag
                .map(emp -> {
                    // Construct Full Name
                    String fullName = emp.getFirstName() +
                            (emp.getMiddleName() != null && !emp.getMiddleName().isEmpty() ? " " + emp.getMiddleName() : "") +
                            " " + emp.getLastName();

                    // Extract Visa Type & Expiration Date
                    String visaType = emp.getVisaStatuses().get(0);
                    String endDate = emp.getVisaStatuses().get(3);
                    String startDate = emp.getVisaStatuses().get(2);

                    // Calculate Days Left
                    long daysLeft = EmployeeVisaDTO.calculateDaysLeft(startDate, endDate);

                    return new EmployeeVisaDTO(emp.getEmployeeId(), fullName, visaType, endDate, daysLeft);
                })
                .collect(Collectors.toList());

    }
    public Employee updateHouseId(String employeeId, String houseId) {
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));
        employee.setHouseId(houseId);
        return employeeRepository.save(employee);
    }
}
