package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.Job;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, Long> {
  List<Job> findByCustomer_CompanyUser_CompanyUserId(long owner);

  Optional<Job> findByJobIdAndCustomer_CompanyUser_CompanyUserId(long id, long owner);

  List<Job> findByCustomer_CustomerIdAndCustomer_CompanyUser_CompanyUserId(long id, long owner);

  List<Job> findByCustomer_CompanyUser_CompanyUserIdAndJobNameContainingIgnoreCase(
      long owner, String name);
}
