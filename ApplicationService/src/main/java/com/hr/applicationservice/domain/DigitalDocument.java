package com.hr.applicationservice.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "digital_document")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DigitalDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false, length = 255)
    private String employeeId;

    @Column(name = "type")
    private String type;

    @Column(name = "is_required")
    private Boolean isRequired;

    // 改为 TEXT 或者指定更大 length
    @Column(name = "path", columnDefinition = "TEXT")
    private String path;

    @Column(name = "description", length = 1024)
    private String description;

    @Column(name = "title")
    private String title;
}
