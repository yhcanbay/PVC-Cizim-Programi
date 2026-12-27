package com.yhcanbay.PvcApp.service.impl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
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

  @Test
  void updateJob_shouldUpdateAndSave() {
    var customer = new Customer();
    customer.setCustomerId(1L);

    var job = new Job();
    job.setJobId(10L);
    job.setJobName("Old Name");
    job.setCustomer(customer);

    when(ownership.job(10L)).thenReturn(job);

    var state = new State();
    state.setStateName("ONAYLANDI");
    when(states.findById("ONAYLANDI")).thenReturn(Optional.of(state));
    when(jobRepository.save(any(Job.class))).thenReturn(job);

    var dto = DtoJob.builder()
        .jobId(10L)
        .jobName("New Name")
        .customerId(1L)
        .stateName("ONAYLANDI")
        .build();

    var result = jobService.updateJob(10L, dto);

    assertNotNull(result);
    verify(ownership).job(10L);
    verify(jobRepository).save(job);
  }

  @Test
  void updateJob_shouldThrowWhenCustomerIdChanges() {
    var customer = new Customer();
    customer.setCustomerId(1L);

    var job = new Job();
    job.setJobId(10L);
    job.setJobName("Job Name");
    job.setCustomer(customer);

    when(ownership.job(10L)).thenReturn(job);

    var dto = DtoJob.builder()
        .jobId(10L)
        .jobName("Job Name")
        .customerId(2L)
        .build();

    assertThrows(ApiException.class, () -> jobService.updateJob(10L, dto));
  }

  @Test
  void updateJob_shouldThrowWhenStateNotFound() {
    var customer = new Customer();
    customer.setCustomerId(1L);

    var job = new Job();
    job.setJobId(10L);
    job.setJobName("Job Name");
    job.setCustomer(customer);

    when(ownership.job(10L)).thenReturn(job);
    when(states.findById("UNKNOWN")).thenReturn(Optional.empty());

    var dto = DtoJob.builder()
        .jobId(10L)
        .jobName("Job Name")
        .customerId(1L)
        .stateName("UNKNOWN")
        .build();

    assertThrows(ApiException.class, () -> jobService.updateJob(10L, dto));
  }

  @Test
  void getAllJobs_shouldReturnList() {
    when(current.id()).thenReturn(5L);
    var job = new Job();
    job.setJobId(1L);
    job.setJobName("Job 1");

    when(jobRepository.findByCustomer_CompanyUser_CompanyUserId(5L)).thenReturn(List.of(job));

    var result = jobService.getAllJobs();

    assertEquals(1, result.size());
    assertEquals(1L, result.get(0).getJobId());
    verify(jobRepository).findByCustomer_CompanyUser_CompanyUserId(5L);
  }

  @Test
  void getJobById_shouldReturnDto() {
    var job = new Job();
    job.setJobId(2L);
    job.setJobName("Job 2");

    when(ownership.job(2L)).thenReturn(job);

    var result = jobService.getJobById(2L);

    assertNotNull(result);
    assertEquals(2L, result.getJobId());
    verify(ownership).job(2L);
  }

  @Test
  void getJobsByCustomerId_shouldReturnList() {
    when(current.id()).thenReturn(5L);
    var customer = new Customer();
    customer.setCustomerId(3L);

    when(ownership.customer(3L)).thenReturn(customer);

    var job = new Job();
    job.setJobId(4L);
    job.setJobName("Job 4");

    when(jobRepository.findByCustomer_CustomerIdAndCustomer_CompanyUser_CompanyUserId(3L, 5L))
        .thenReturn(List.of(job));

    var result = jobService.getJobsByCustomerId(3L);

    assertEquals(1, result.size());
    assertEquals(4L, result.get(0).getJobId());
    verify(ownership).customer(3L);
    verify(jobRepository).findByCustomer_CustomerIdAndCustomer_CompanyUser_CompanyUserId(3L, 5L);
  }
}