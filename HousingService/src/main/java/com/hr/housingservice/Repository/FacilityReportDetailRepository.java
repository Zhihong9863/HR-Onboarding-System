package com.hr.housingservice.Repository;

import com.hr.housingservice.Entity.FacilityReportDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacilityReportDetailRepository extends JpaRepository<FacilityReportDetail, Integer> {
}
