package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.PvcMeasure;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PvcMeasureRepository extends JpaRepository<PvcMeasure, Long> {
  List<PvcMeasure> findByJob_Customer_CompanyUser_CompanyUserId(long owner);

  Optional<PvcMeasure> findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(
      long id, long owner);

  List<PvcMeasure> findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(long jobId, long owner);
}
