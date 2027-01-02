package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.yhcanbay.PvcApp.dto.DtoJob;
import com.yhcanbay.PvcApp.entity.Customer;
import com.yhcanbay.PvcApp.entity.Job;
import com.yhcanbay.PvcApp.entity.State;
import com.yhcanbay.PvcApp.repository.FinanceEntryRepository;
import com.yhcanbay.PvcApp.repository.JobRepository;
import com.yhcanbay.PvcApp.repository.StateRepository;
import com.yhcanbay.PvcApp.security.ApiException;
import com.yhcanbay.PvcApp.security.CurrentUser;
import com.yhcanbay.PvcApp.security.Ownership;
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
class JobServiceImplAiTests {

  @Mock
  private JobRepository jobRepository;

  @Mock
  private StateRepository states;

  @Mock
  private CurrentUser current;

  @Mock
  private Ownership ownership;

  @Mock
  private SavedQuoteServiceImpl quotes;

  @Mock
  private FinanceEntryRepository financeEntries;

  @InjectMocks
  private JobServiceImpl jobService;

  private Job job;
  private Customer customer;
  private State state;

  @BeforeEach
  void setUp() {
    customer = new Customer();
    customer.setCustomerId(1L);

    state = new State();
    state.setStateName("TEKLIF_VERILDI");

    job = new Job();
    job.setJobId(10L);
    job.setJobName("Test Job");
    job.setJobAddress("Test Address");
    job.setCustomer(customer);
    job.setState(state);
  }

  @Test
  void updatesJobSuccessfully() {
    DtoJob dto = DtoJob.builder()
        .jobId(10L)
        .jobName("Updated Job")
        .jobAddress("Updated Address")
        .customerId(1L)
        .stateName("ONAYLANDI")
        .build();

    State newState = new State();
    newState.setStateName("ONAYLANDI");

    when(ownership.job(10L)).thenReturn(job);
    when(states.findById("ONAYLANDI")).thenReturn(Optional.of(newState));
    when(jobRepository.save(job)).thenReturn(job);

    DtoJob result = jobService.updateJob(10L, dto);

    assertNotNull(result);
    assertEquals("Updated Job", result.getJobName());
    verify(ownership).job(10L);
    verify(states).findById("ONAYLANDI");
    verify(jobRepository).save(job);
  }

  @Test
  void updateJobRejectsCustomerMismatch() {
    DtoJob dto = DtoJob.builder()
        .jobId(10L)
        .jobName("Job")
        .customerId(999L)
        .build();

    when(ownership.job(10L)).thenReturn(job);

    assertThrows(ApiException.class, () -> jobService.updateJob(10L, dto));
    verify(ownership).job(10L);
  }

  @Test
  void updateJobRejectsInvalidState() {
    DtoJob dto = DtoJob.builder()
        .jobId(10L)
        .jobName("Job")
        .customerId(1L)
        .stateName("INVALID_STATE")
        .build();

    when(ownership.job(10L)).thenReturn(job);
    when(states.findById("INVALID_STATE")).thenReturn(Optional.empty());

    assertThrows(ApiException.class, () -> jobService.updateJob(10L, dto));
    verify(ownership).job(10L);
    verify(states).findById("INVALID_STATE");
  }

  @Test
  void returnsAllJobsForCurrentUser() {
    when(current.id()).thenReturn(1L);
    when(jobRepository.findByCustomer_CompanyUser_CompanyUserId(1L)).thenReturn(List.of(job));

    List<DtoJob> result = jobService.getAllJobs();

    assertNotNull(result);
    assertEquals(1, result.size());
    assertEquals(10L, result.get(0).getJobId());
    verify(current).id();
    verify(jobRepository).findByCustomer_CompanyUser_CompanyUserId(1L);
  }

  @Test
  void returnsJobById() {
    when(ownership.job(10L)).thenReturn(job);

    DtoJob result = jobService.getJobById(10L);

    assertNotNull(result);
    assertEquals(10L, result.getJobId());
    verify(ownership).job(10L);
  }

  @Test
  void returnsJobsByCustomerId() {
    when(current.id()).thenReturn(1L);
    when(ownership.customer(1L)).thenReturn(customer);
    when(jobRepository.findByCustomer_CustomerIdAndCustomer_CompanyUser_CompanyUserId(1L, 1L))
        .thenReturn(List.of(job));

    List<DtoJob> result = jobService.getJobsByCustomerId(1L);

    assertNotNull(result);
    assertEquals(1, result.size());
    assertEquals(10L, result.get(0).getJobId());
    verify(ownership).customer(1L);
    verify(jobRepository).findByCustomer_CustomerIdAndCustomer_CompanyUser_CompanyUserId(1L, 1L);
  }
}