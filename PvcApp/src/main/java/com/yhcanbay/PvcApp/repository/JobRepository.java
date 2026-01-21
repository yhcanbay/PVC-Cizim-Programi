package com.yhcanbay.PvcApp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.Job;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByJobNameContainingIgnoreCase(String jobName);

    @Query(value = "select * from job j where j.customer_id = :id", nativeQuery = true)
    List<Job> findByCustomer_CustomerId(@Param("id") Long id);
}
