package com.hr.housingservice.Entity;


import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "house")
public class House {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "Landlord_id")
    @JsonBackReference
    private Landlord landlord;

    @Transient
    private Integer landlordId;

    @Column(name = "address", nullable = false, length = 255)
    private String address;

    @Column(name = "max_occupants", nullable = false)
    private Integer maxOccupant;

    @OneToMany(mappedBy = "house", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Facility> facilities = new ArrayList<>();

    @Transient
    private List<Employee> employees = new ArrayList<>();

    @Column(name="beds")
    private Integer beds;

    @Column(name="mattresses")
    private Integer mattresses;

    @Column(name="tables")
    private Integer tables;

    @Column(name="chairs")
    private Integer chairs;
}

