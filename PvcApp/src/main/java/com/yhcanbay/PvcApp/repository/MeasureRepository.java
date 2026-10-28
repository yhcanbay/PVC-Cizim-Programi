package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.Measure;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasureRepository extends JpaRepository<Measure, Long> {
  List<Measure> findByJob_Customer_CompanyUser_CompanyUserId(long owner);

  Optional<Measure> findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(long id, long owner);

  List<Measure> findByJob_JobIdAndJob_Customer_CompanyUser_CompanyUserId(long jobId, long owner);
}
