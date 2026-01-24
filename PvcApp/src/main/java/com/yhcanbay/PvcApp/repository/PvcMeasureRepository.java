package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.PvcMeasure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PvcMeasureRepository extends JpaRepository<PvcMeasure, Long> {
    List<PvcMeasure> findByJob_JobId(Long id);
}
