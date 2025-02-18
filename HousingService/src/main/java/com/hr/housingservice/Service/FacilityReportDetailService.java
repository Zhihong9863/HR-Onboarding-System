package com.hr.housingservice.Service;

import com.hr.housingservice.Dao.FacilityReportDetailDao;
import com.hr.housingservice.Entity.FacilityReportDetail;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class FacilityReportDetailService {


    private final FacilityReportDetailDao facilityReportDetailDao;
    @Autowired
    public FacilityReportDetailService(FacilityReportDetailDao facilityReportDetailDao) {
        this.facilityReportDetailDao = facilityReportDetailDao;
    }

    public List<FacilityReportDetail> getAllDetails() {
        return facilityReportDetailDao.findAll();
    }

    public FacilityReportDetail getDetailById(int id) {
        return facilityReportDetailDao.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReportDetail with id " + id + " not found."));
    }

    public FacilityReportDetail addDetail(FacilityReportDetail detail) {
        return facilityReportDetailDao.save(detail);
    }

    public FacilityReportDetail updateDetail(FacilityReportDetail detail) {
        return facilityReportDetailDao.update(detail);
    }

    public void deleteDetailById(int id) {
        facilityReportDetailDao.deleteById(id);
    }

    public List<FacilityReportDetail> getDetailsByReportId(int reportId) {
        return facilityReportDetailDao.findByFacilityReportId(reportId);
    }

    public boolean detailExists(int id) {
        return facilityReportDetailDao.existsById(id);
    }

    public void deleteAllDetails() {
        facilityReportDetailDao.deleteAll();
    }

    public FacilityReportDetail patchDetail(int id, FacilityReportDetail updatedFields) {
        FacilityReportDetail existingDetail = facilityReportDetailDao.findById(id)
                .orElseThrow(() -> new RuntimeException("FacilityReportDetail with id " + id + " not found."));

        if (updatedFields.getComment() != null) {
            existingDetail.setComment(updatedFields.getComment());
        }
        if (updatedFields.getLastModificationDate() != null) {
            existingDetail.setLastModificationDate(updatedFields.getLastModificationDate());
        }
        // add more field here
        return facilityReportDetailDao.update(existingDetail);
    }
}
