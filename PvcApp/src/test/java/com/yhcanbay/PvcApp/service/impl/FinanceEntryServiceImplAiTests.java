package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.dto.DtoFinanceSummary;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.FinanceEntry;
import com.yhcanbay.PvcApp.entity.FinanceEntryType;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.repository.FinanceEntryRepository;
import com.yhcanbay.PvcApp.security.ApiException;
import com.yhcanbay.PvcApp.security.CurrentUser;
import com.yhcanbay.PvcApp.security.Ownership;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class FinanceEntryServiceImplAiTests {

  @Mock
  private FinanceEntryRepository financeEntryRepository;

  @Mock
  private CurrentUser current;

  @Mock
  private Ownership ownership;

  @InjectMocks
  private FinanceEntryServiceImpl financeEntryService;

  private CompanyUser companyUser;
  private FinanceEntry financeEntry;

  @BeforeEach
  void setUp() {
    companyUser = new CompanyUser();
    companyUser.setCompanyUserId(1L);
    companyUser.setUsername("testuser");

    financeEntry = new FinanceEntry();
    financeEntry.setFinanceEntryId(10L);
    financeEntry.setCompanyUser(companyUser);
    financeEntry.setEntryType(FinanceEntryType.EXPENSE);
    financeEntry.setCategory("Test Category");
    financeEntry.setAmount(BigDecimal.valueOf(100.00));
    financeEntry.setEntryDate(LocalDate.of(2023, 5, 10));
  }

  @Test
  void saveFinanceEntryRejectsNullDto() {
    assertThrows(IllegalArgumentException.class, () -> financeEntryService.saveFinanceEntry(null));
  }

  @Test
  void updateFinanceEntryRejectsNullIdOrDto() {
    assertThrows(IllegalArgumentException.class, () -> financeEntryService.updateFinanceEntry(null, new DtoFinanceEntry()));
    assertThrows(IllegalArgumentException.class, () -> financeEntryService.updateFinanceEntry(10L, null));
  }

  @Test
  void deleteFinanceEntrySuccessfully() {
    when(current.id()).thenReturn(1L);
    when(financeEntryRepository.findByFinanceEntryIdAndCompanyUser_CompanyUserId(10L, 1L))
        .thenReturn(Optional.of(financeEntry));

    financeEntryService.deleteFinanceEntry(10L);

    verify(current).id();
    verify(financeEntryRepository).findByFinanceEntryIdAndCompanyUser_CompanyUserId(10L, 1L);
    verify(financeEntryRepository).deleteById(10L);
  }

  @Test
  void getYearlySummaryProcessesExpenseAndNullJob() {
    FinanceEntry expenseEntry = new FinanceEntry();
    expenseEntry.setCompanyUser(companyUser);
    expenseEntry.setEntryType(FinanceEntryType.EXPENSE);
    expenseEntry.setCategory("Expense Category");
    expenseEntry.setAmount(BigDecimal.valueOf(50.00));
    expenseEntry.setEntryDate(LocalDate.of(2023, 1, 15));
    expenseEntry.setJob(null);

    when(current.id()).thenReturn(1L);
    when(financeEntryRepository.findByCompanyUser_CompanyUserIdAndEntryDateBetweenOrderByEntryDateDesc(
        eq(1L), any(LocalDate.class), any(LocalDate.class)))
        .thenReturn(List.of(expenseEntry));

    DtoFinanceSummary summary = financeEntryService.getYearlySummary(2023);

    assertNotNull(summary);
    assertEquals(BigDecimal.valueOf(50.00), summary.getTotalExpense());
    verify(current).id();
  }

  @Test
  void saveFinanceEntryRejectsMissingJobOwner() {
    DtoFinanceEntry dto = DtoFinanceEntry.builder()
        .entryType(FinanceEntryType.INCOME)
        .category("Category")
        .amount(BigDecimal.TEN)
        .entryDate(LocalDate.now())
        .jobId(99L)
        .build();

    Job job = new Job();
    CompanyUser otherUser = new CompanyUser();
    otherUser.setUsername("other");
    com.yhcanbay.PvcApp.entity.Customer customer = new com.yhcanbay.PvcApp.entity.Customer();
    customer.setCompanyUser(otherUser);
    job.setCustomer(customer);

    when(current.entity()).thenReturn(companyUser);
    when(ownership.job(99L)).thenReturn(job);
    when(current.principal()).thenReturn(new CurrentUser.Principal(1L, "testuser", java.util.UUID.randomUUID()));

    assertThrows(ApiException.class, () -> financeEntryService.saveFinanceEntry(dto));
    verify(ownership).job(99L);
  }

  @Test
  void saveFinanceEntryRejectsInvalidDtoFields() {
    DtoFinanceEntry dto = DtoFinanceEntry.builder()
        .entryType(null)
        .category("")
        .amount(null)
        .entryDate(null)
        .build();

    assertThrows(IllegalArgumentException.class, () -> financeEntryService.saveFinanceEntry(dto));
  }

  @Test
  void updateFinanceEntryRejectsForeignEntityOwner() {
    CompanyUser otherUser = new CompanyUser();
    otherUser.setUsername("other");
    financeEntry.setCompanyUser(otherUser);

    DtoFinanceEntry dto = DtoFinanceEntry.builder()
        .entryType(FinanceEntryType.INCOME)
        .category("Cat")
        .amount(BigDecimal.TEN)
        .entryDate(LocalDate.now())
        .build();

    when(current.id()).thenReturn(1L);
    when(financeEntryRepository.findByFinanceEntryIdAndCompanyUser_CompanyUserId(10L, 1L))
        .thenReturn(Optional.of(financeEntry));
    when(current.principal()).thenReturn(new CurrentUser.Principal(1L, "testuser", java.util.UUID.randomUUID()));

    assertThrows(ApiException.class, () -> financeEntryService.updateFinanceEntry(10L, dto));
  }
}