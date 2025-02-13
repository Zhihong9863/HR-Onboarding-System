package com.hr.employeeservice.service;

import com.hr.employeeservice.domain.Address;
import com.hr.employeeservice.domain.Contact;
import com.hr.employeeservice.domain.Employee;
import com.hr.employeeservice.domain.PersonalDocument;
import com.hr.employeeservice.domain.VisaStatus;
import com.hr.employeeservice.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {
  @Autowired
  private EmployeeRepository employeeRepository;

  public Optional<Employee> getEmployeeByEmail(String email) {
    return employeeRepository.findByEmail(email);
  }

  public Optional<Employee> getFirstEmployee() {
    return employeeRepository.findAll().stream().findFirst(); // Temporary logic for testing
  }

  public Optional<Employee> getEmployeeById(String userId) {
    return employeeRepository.findByUserId(userId).map(employee -> {
      if (employee.getSsn() != null && employee.getSsn().length() >= 9) {
        employee.setSsn("XXX-XX-" + employee.getSsn().substring(7));
      } else {
        employee.setSsn("XXX-XX-XXXX"); // Default masking if SSN is null
      }
      // Convert MongoDB string arrays into Java objects

      return employee;
    });
  }

  public Employee updateEmployee(String userId, Employee updatedEmployee) {
    Optional<Employee> existingEmployeeOpt = employeeRepository.findByUserId(userId);

    if (existingEmployeeOpt.isPresent()) {
      Employee existingEmployee = existingEmployeeOpt.get();

      // Ensure the `_id` remains unchanged (critical for updating the correct record)
      updatedEmployee.setId(existingEmployee.getId());

      // Update only necessary fields
      existingEmployee.setFirstName(updatedEmployee.getFirstName());
      existingEmployee.setLastName(updatedEmployee.getLastName());
      existingEmployee.setEmail(updatedEmployee.getEmail());
      existingEmployee.setCellPhone(updatedEmployee.getCellPhone());
      existingEmployee.setAlternatePhone(updatedEmployee.getAlternatePhone());

      existingEmployee.setGender(updatedEmployee.getGender());
      existingEmployee.setDob(updatedEmployee.getDob());
      existingEmployee.setProfilePictureUrl(updatedEmployee.getProfilePictureUrl());

      // Update address, contact, visaStatus, and personal documents directly
      existingEmployee.setAddresses(updatedEmployee.getAddresses());
      existingEmployee.setContacts(updatedEmployee.getContacts());
      existingEmployee.setVisaStatuses(updatedEmployee.getVisaStatuses());
      existingEmployee.setPersonalDocuments(updatedEmployee.getPersonalDocuments());

      // Ensure SSN remains unchanged (readonly)
      existingEmployee.setSsn(existingEmployee.getSsn());

      // Save the updated record (ensures update instead of insert)
      return employeeRepository.save(existingEmployee);
    } else {
      throw new RuntimeException("Employee not found with userId: " + userId);
    }
  }



  private Address mapAddress(List<String> addressArray) {
    if (addressArray == null || addressArray.size() < 6) return null;
    Address address = new Address();
    address.setId(addressArray.get(0));
    address.setAddressLine1(addressArray.get(1));
    address.setAddressLine2(addressArray.get(2));
    address.setCity(addressArray.get(3));
    address.setState(addressArray.get(4));
    address.setZip(addressArray.get(5));
    return address;
  }

  private Contact mapContact(List<String> contactArray) {
    if (contactArray == null || contactArray.size() < 8) return null;
    Contact contact = new Contact();
    contact.setId(contactArray.get(0));
    contact.setFirstName(contactArray.get(1));
    contact.setLastName(contactArray.get(2));
    contact.setCellPhone(contactArray.get(3));
    contact.setAlternatePhone(contactArray.get(4));
    contact.setEmail(contactArray.get(5));
    contact.setRelationship(contactArray.get(6));
    contact.setType(contactArray.get(7));
    return contact;
  }

  private VisaStatus mapVisaStatus(List<String> visaArray) {
    if (visaArray == null || visaArray.size() < 6) return null;
    VisaStatus visa = new VisaStatus();
    visa.setId(visaArray.get(0));
    visa.setVisaType(visaArray.get(1));
    visa.setActiveFlag(Boolean.parseBoolean(visaArray.get(2)));
    visa.setStartDate(visaArray.get(3));
    visa.setEndDate(visaArray.get(4));
    visa.setLastModificationDate(visaArray.get(5));
    return visa;
  }

  private PersonalDocument mapPersonalDocument(List<String> docArray) {
    if (docArray == null || docArray.size() < 5) return null;
    PersonalDocument doc = new PersonalDocument();
    doc.setId(docArray.get(0));
    doc.setPath(docArray.get(1));
    doc.setTitle(docArray.get(2));
    doc.setComment(docArray.get(3));
    doc.setCreateDate(docArray.get(4));
    return doc;
  }

}
