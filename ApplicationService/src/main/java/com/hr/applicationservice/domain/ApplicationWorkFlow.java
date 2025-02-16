package com.hr.applicationservice.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "application_workflow")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationWorkFlow {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Store the employeeId from Cognito, which is the user's sub
    @Column(name = "employee_id", nullable = false, length = 255)
    private String employeeId;

    @Column(name = "create_date", nullable = false)
    private LocalDateTime createDate;

    @Column(name = "last_modification_date")
    private LocalDateTime lastModificationDate;

    @Column(name = "status", nullable = false)
    private String status;  // PENDING, APPROVED, REJECTED

    @Column(name = "comment", length = 1024)
    private String comment;

    @Column(name = "application_type")
    private String applicationType;
}
