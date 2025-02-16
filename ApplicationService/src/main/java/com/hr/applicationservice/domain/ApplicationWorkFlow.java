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

    // store Cognito sub as a readable string, so that both MySQL and MongoDB can query by employee_id
    @Column(name = "employee_id", nullable = false, length = 255)
    private String employeeId;

    @Column(name = "create_date", nullable = false)
    private LocalDateTime createDate;

    @Column(name = "last_modification_date")
    private LocalDateTime lastModificationDate;

    @Column(name = "status", nullable = false)
    private String status;  // DRAFT, PENDING, APPROVED, REJECTED

    @Column(name = "comment", length = 1024)
    private String comment;

    @Column(name = "application_type")
    private String applicationType;
}
