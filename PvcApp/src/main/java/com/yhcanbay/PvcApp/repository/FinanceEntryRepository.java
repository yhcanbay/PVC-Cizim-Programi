package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.FinanceEntry;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface FinanceEntryRepository extends JpaRepository<FinanceEntry, Long> {

  java.util.Optional<FinanceEntry> findByFinanceEntryIdAndCompanyUser_CompanyUserId(
      long id, long owner);

  List<FinanceEntry> findByCompanyUser_CompanyUserIdOrderByEntryDateDesc(long owner);

  List<FinanceEntry> findByCompanyUser_CompanyUserIdAndEntryDateBetweenOrderByEntryDateDesc(
      long owner, LocalDate startDate, LocalDate endDate);

  /** Keeps the entries of a job that is about to be deleted. */
  @Modifying
  @Query("update FinanceEntry entry set entry.job = null where entry.job.jobId = :jobId")
  void detachFromJob(long jobId);

  /** Keeps the entries of all jobs of a customer who is about to be deleted. */
  @Modifying
  @Query(
      "update FinanceEntry entry set entry.job = null where entry.job.jobId in"
          + " (select job.jobId from Job job where job.customer.customerId = :customerId)")
  void detachFromCustomer(long customerId);
}
