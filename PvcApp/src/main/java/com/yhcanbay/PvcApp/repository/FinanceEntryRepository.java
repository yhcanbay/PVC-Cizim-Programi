package com.yhcanbay.PvcApp.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.FinanceEntry;

@Repository
public interface FinanceEntryRepository extends JpaRepository<FinanceEntry, Long> {

    List<FinanceEntry> findByCompanyUser_UsernameOrderByEntryDateDesc(String username);

    List<FinanceEntry> findByCompanyUser_UsernameAndEntryDateBetweenOrderByEntryDateDesc(
            String username,
            LocalDate startDate,
            LocalDate endDate);
}
