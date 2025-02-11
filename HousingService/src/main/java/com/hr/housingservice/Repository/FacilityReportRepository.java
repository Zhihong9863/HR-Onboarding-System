package com.hr.housingservice.Repository;

import com.hr.housingservice.Entity.FacilityReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacilityReportRepository extends JpaRepository<FacilityReport, Integer> {
}