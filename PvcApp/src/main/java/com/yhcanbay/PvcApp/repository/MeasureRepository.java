package com.yhcanbay.PvcApp.repository;

import java.util.List;
import com.yhcanbay.PvcApp.entity.Measure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface MeasureRepository extends JpaRepository<Measure, Long> {

    List<Measure> findByJob_JobId(Long id);
}
