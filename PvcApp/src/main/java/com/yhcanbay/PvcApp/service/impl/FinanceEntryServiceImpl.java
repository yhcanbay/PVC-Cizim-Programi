package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.FinanceEntryAdapter;
import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.dto.DtoFinanceSummary;
import com.yhcanbay.PvcApp.dto.DtoMonthlyFinanceSummary;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.FinanceEntry;
import com.yhcanbay.PvcApp.entity.FinanceEntryType;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.repository.CompanyUserRepository;
import com.yhcanbay.PvcApp.repository.FinanceEntryRepository;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.service.IFinanceEntryService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
@org.springframework.transaction.annotation.Transactional
public class FinanceEntryServiceImpl implements IFinanceEntryService {
  @Autowired private com.yhcanbay.PvcApp.security.CurrentUser current;
  @Autowired private com.yhcanbay.PvcApp.security.Ownership ownership;

  @Autowired private FinanceEntryRepository financeEntryRepository;

  @Autowired private CompanyUserRepository companyUserRepository;

  @Autowired private JobRepository jobRepository;

  private final FinanceEntryAdapter adapter = FinanceEntryAdapter.getInstance();

  @Override
  public DtoFinanceEntry saveFinanceEntry(DtoFinanceEntry dto) {
    if (dto == null) {
      throw new IllegalArgumentException("DtoFinanceEntry cannot be null");
    }
    validateDto(dto);
    FinanceEntry entity = adapter.createEntity(dto);
    entity.setCompanyUser(getCurrentCompanyUser());
    setJob(dto, entity);
    return adapter.toDto(financeEntryRepository.save(entity));
  }

  @Override
  public DtoFinanceEntry updateFinanceEntry(Long id, DtoFinanceEntry dto) {
    if (id == null || dto == null) {
      throw new IllegalArgumentException("Finance entry id and dto are required");
    }
    FinanceEntry entity =
        financeEntryRepository
            .findByFinanceEntryIdAndCompanyUser_CompanyUserId(id, current.id())
            .orElseThrow(com.yhcanbay.PvcApp.security.ApiException::missing);
    ensureOwner(entity);
    adapter.updateEntity(dto, entity);
    validateEntity(entity);
    if (dto.getJobId() != null) {
      setJob(dto, entity);
    }
    return adapter.toDto(financeEntryRepository.save(entity));
  }

  @Override
  public void deleteFinanceEntry(Long id) {
    FinanceEntry entity =
        financeEntryRepository
            .findByFinanceEntryIdAndCompanyUser_CompanyUserId(id, current.id())
            .orElseThrow(com.yhcanbay.PvcApp.security.ApiException::missing);
    ensureOwner(entity);
    financeEntryRepository.deleteById(id);
  }

  @Override
  public List<DtoFinanceEntry> getAllFinanceEntries() {
    List<FinanceEntry> entities =
        financeEntryRepository.findByCompanyUser_CompanyUserIdOrderByEntryDateDesc(current.id());
    List<DtoFinanceEntry> dtos = new ArrayList<>();
    for (FinanceEntry entity : entities) {
      dtos.add(adapter.toDto(entity));
    }
    return dtos;
  }

  @Override
  public DtoFinanceSummary getYearlySummary(int year) {
    LocalDate startDate = LocalDate.of(year, 1, 1);
    LocalDate endDate = LocalDate.of(year, 12, 31);
    List<FinanceEntry> yearlyEntries =
        financeEntryRepository
            .findByCompanyUser_CompanyUserIdAndEntryDateBetweenOrderByEntryDateDesc(
                current.id(), startDate, endDate);

    List<DtoMonthlyFinanceSummary> monthlySummaries = new ArrayList<>();
    for (int month = 1; month <= 12; month++) {
      YearMonth yearMonth = YearMonth.of(year, month);
      monthlySummaries.add(
          buildMonthlySummary(
              yearlyEntries.stream()
                  .filter(entry -> YearMonth.from(entry.getEntryDate()).equals(yearMonth))
                  .toList(),
              year,
              month));
    }

    Totals totals = calculateTotals(yearlyEntries);
    return DtoFinanceSummary.builder()
        .year(year)
        .month(null)
        .totalIncome(totals.totalIncome())
        .totalExpense(totals.totalExpense())
        .netTotal(totals.netTotal())
        .monthlySummaries(monthlySummaries)
        .build();
  }

  @Override
  public DtoFinanceSummary getMonthlySummary(int year, int month) {
    YearMonth yearMonth = YearMonth.of(year, month);
    List<FinanceEntry> monthlyEntries =
        financeEntryRepository
            .findByCompanyUser_CompanyUserIdAndEntryDateBetweenOrderByEntryDateDesc(
                current.id(), yearMonth.atDay(1), yearMonth.atEndOfMonth());
    Totals totals = calculateTotals(monthlyEntries);
    return DtoFinanceSummary.builder()
        .year(year)
        .month(month)
        .totalIncome(totals.totalIncome())
        .totalExpense(totals.totalExpense())
        .netTotal(totals.netTotal())
        .monthlySummaries(List.of(buildMonthlySummary(monthlyEntries, year, month)))
        .build();
  }

  private DtoMonthlyFinanceSummary buildMonthlySummary(
      List<FinanceEntry> entries, int year, int month) {
    Totals totals = calculateTotals(entries);
    return DtoMonthlyFinanceSummary.builder()
        .year(year)
        .month(month)
        .totalIncome(totals.totalIncome())
        .totalExpense(totals.totalExpense())
        .netTotal(totals.netTotal())
        .build();
  }

  private Totals calculateTotals(List<FinanceEntry> entries) {
    BigDecimal totalIncome = BigDecimal.ZERO;
    BigDecimal totalExpense = BigDecimal.ZERO;

    for (FinanceEntry entry : entries) {
      BigDecimal amount = entry.getAmount() == null ? BigDecimal.ZERO : entry.getAmount();
      if (entry.getEntryType() == FinanceEntryType.INCOME) {
        totalIncome = totalIncome.add(amount);
      } else if (entry.getEntryType() == FinanceEntryType.EXPENSE) {
        totalExpense = totalExpense.add(amount);
      }
    }

    return new Totals(totalIncome, totalExpense, totalIncome.subtract(totalExpense));
  }

  private void setJob(DtoFinanceEntry dto, FinanceEntry entity) {
    if (dto.getJobId() == null) {
      return;
    }
    Job job = ownership.job(dto.getJobId());
    if (job.getCustomer() == null
        || job.getCustomer().getCompanyUser() == null
        || !getCurrentUsername().equals(job.getCustomer().getCompanyUser().getUsername())) {
      throw com.yhcanbay.PvcApp.security.ApiException.missing();
    }
    entity.setJob(job);
  }

  private void validateDto(DtoFinanceEntry dto) {
    if (dto.getEntryType() == null
        || dto.getCategory() == null
        || dto.getCategory().isBlank()
        || dto.getAmount() == null
        || dto.getEntryDate() == null) {
      throw new IllegalArgumentException("Entry type, category, amount and date are required");
    }
    com.yhcanbay.PvcApp.security.InputChecks.text(dto.getCategory(), 100, true);
    com.yhcanbay.PvcApp.security.InputChecks.text(dto.getDescription(), 2000, false);
    com.yhcanbay.PvcApp.security.InputChecks.money(dto.getAmount());
    if (dto.getAmount().compareTo(BigDecimal.ZERO) < 0) {
      throw new IllegalArgumentException("Amount cannot be negative");
    }
  }

  private void validateEntity(FinanceEntry entity) {
    validateDto(adapter.toDto(entity));
  }

  private void ensureOwner(FinanceEntry entity) {
    String username = getCurrentUsername();
    if (entity.getCompanyUser() == null
        || !username.equals(entity.getCompanyUser().getUsername())) {
      throw com.yhcanbay.PvcApp.security.ApiException.missing();
    }
  }

  private CompanyUser getCurrentCompanyUser() {
    return current.entity();
  }

  private String getCurrentUsername() {
    return current.principal().username();
  }

  private record Totals(BigDecimal totalIncome, BigDecimal totalExpense, BigDecimal netTotal) {}
}
