package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.yhcanbay.PvcApp.dto.DtoFinanceEntry;
import com.yhcanbay.PvcApp.entity.CompanyUser;
import com.yhcanbay.PvcApp.entity.Customer;
import com.yhcanbay.PvcApp.entity.FinanceEntry;
import com.yhcanbay.PvcApp.entity.FinanceEntryType;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.repository.FinanceEntryRepository;
import com.yhcanbay.PvcApp.security.ApiException;
import com.yhcanbay.PvcApp.security.CurrentUser;
import com.yhcanbay.PvcApp.security.Ownership;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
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
  private CurrentUser current;

  @Mock
  private Ownership ownership;

  @Mock
  private FinanceEntryRepository financeEntryRepository;

  @InjectMocks
  private FinanceEntryServiceImpl financeEntryService;

  @Test
  void saveFinanceEntry_shouldThrowWhenDtoIsNull() {
    assertThrows(IllegalArgumentException.class, () -> financeEntryService.saveFinanceEntry(null));
  }

  @Test
  void updateFinanceEntry_shouldThrowWhenIdOrDtoIsNull() {
    assertThrows(IllegalArgumentException.class, () -> financeEntryService.updateFinanceEntry(null, new DtoFinanceEntry()));
  }

  @Test
  void deleteFinanceEntry_shouldDeleteSuccessfully() {
    when(current.id()).thenReturn(1L);
    var user = new CompanyUser();
    user.setUsername("testuser");

    var entity = new FinanceEntry();
    entity.setFinanceEntryId(10L);
    entity.setCompanyUser(user);

    var principal = new CurrentUser.Principal(1L, "testuser", null);
    when(current.principal()).thenReturn(principal);
    when(financeEntryRepository.findByFinanceEntryIdAndCompanyUser_CompanyUserId(10L, 1L))
        .thenReturn(Optional.of(entity));

    assertDoesNotThrow(() -> financeEntryService.deleteFinanceEntry(10L));
    verify(financeEntryRepository).deleteById(10L);
  }

  @Test
  void calculateTotals_shouldAccumulateExpense() {
    when(current.id()).thenReturn(1L);
    var entry = new FinanceEntry();
    entry.setEntryType(FinanceEntryType.EXPENSE);
    entry.setAmount(new BigDecimal("50.00"));
    entry.setEntryDate(LocalDate.of(2023, 5, 10));

    when(financeEntryRepository.findByCompanyUser_CompanyUserIdAndEntryDateBetweenOrderByEntryDateDesc(
        eq(1L), any(LocalDate.class), any(LocalDate.class)))
        .thenReturn(java.util.List.of(entry));

    var summary = financeEntryService.getYearlySummary(2023);
    assertEquals(new BigDecimal("50.00"), summary.getTotalExpense());
  }

  @Test
  void setJob_shouldReturnEarlyWhenJobIdIsNull() {
    var dto = new DtoFinanceEntry();
    dto.setJobId(null);
    dto.setEntryType(FinanceEntryType.INCOME);
    dto.setCategory("Test");
    dto.setAmount(BigDecimal.TEN);
    dto.setEntryDate(LocalDate.now());

    var companyUser = new CompanyUser();
    companyUser.setUsername("user");
    when(current.entity()).thenReturn(companyUser);
    var principal = new CurrentUser.Principal(1L, "user", null);
    when(current.principal()).thenReturn(principal);
    when(financeEntryRepository.save(any(FinanceEntry.class))).thenAnswer(inv -> inv.getArgument(0));

    var result = financeEntryService.saveFinanceEntry(dto);
    assertNotNull(result);
  }

  @Test
  void setJob_shouldThrowWhenJobOwnerMismatch() {
    var dto = new DtoFinanceEntry();
    dto.setJobId(15L);
    dto.setEntryType(FinanceEntryType.INCOME);
    dto.setCategory("Test");
    dto.setAmount(BigDecimal.TEN);
    dto.setEntryDate(LocalDate.now());

    var otherUser = new CompanyUser();
    otherUser.setUsername("other");
    var customer = new Customer();
    customer.setCompanyUser(otherUser);

    var job = new Job();
    job.setJobId(15L);
    job.setCustomer(customer);

    when(ownership.job(15L)).thenReturn(job);
    var principal = new CurrentUser.Principal(1L, "owner", null);
    when(current.principal()).thenReturn(principal);
    when(current.entity()).thenReturn(new CompanyUser());

    assertThrows(ApiException.class, () -> financeEntryService.saveFinanceEntry(dto));
  }

  @Test
  void validateDto_shouldThrowWhenFieldsAreMissing() {
    var dto = new DtoFinanceEntry();
    dto.setEntryType(null);
    dto.setCategory("");
    dto.setAmount(null);
    dto.setEntryDate(null);

    assertThrows(IllegalArgumentException.class, () -> financeEntryService.saveFinanceEntry(dto));
  }

  @Test
  void ensureOwner_shouldThrowWhenCompanyUserMismatch() {
    when(current.id()).thenReturn(1L);
    var user1 = new CompanyUser();
    user1.setUsername("user1");

    var entity = new FinanceEntry();
    entity.setFinanceEntryId(20L);
    entity.setCompanyUser(user1);

    when(financeEntryRepository.findByFinanceEntryIdAndCompanyUser_CompanyUserId(20L, 1L))
        .thenReturn(Optional.of(entity));

    var principal = new CurrentUser.Principal(1L, "user2", null);
    when(current.principal()).thenReturn(principal);

    assertThrows(ApiException.class, () -> financeEntryService.deleteFinanceEntry(20L));
  }
}