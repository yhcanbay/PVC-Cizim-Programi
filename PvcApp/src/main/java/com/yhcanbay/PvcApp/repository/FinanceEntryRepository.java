package com.yhcanbay.PvcApp.repository;

import com.yhcanbay.PvcApp.entity.FinanceEntry;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FinanceEntryRepository extends JpaRepository<FinanceEntry, Long> {

  java.util.Optional<FinanceEntry> findByFinanceEntryIdAndCompanyUser_CompanyUserId(
      long id, long owner);

  List<FinanceEntry> findByCompanyUser_CompanyUserIdOrderByEntryDateDesc(long owner);

  List<FinanceEntry> findByCompanyUser_CompanyUserIdAndEntryDateBetweenOrderByEntryDateDesc(
      long owner, LocalDate startDate, LocalDate endDate);
}
