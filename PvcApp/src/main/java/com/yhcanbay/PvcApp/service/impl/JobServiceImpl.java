package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.JobAdapter;
import com.yhcanbay.PvcApp.dto.DtoJob;
import com.yhcanbay.PvcApp.repository.*;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.IJobService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class JobServiceImpl implements IJobService {
  private final JobRepository jobRepository;
  private final StateRepository states;
  private final CurrentUser current;
  private final Ownership ownership;
  private final SavedQuoteServiceImpl quotes;
  private final FinanceEntryRepository financeEntries;
  private final JobAdapter adapter = JobAdapter.getInstance();

  public DtoJob saveJob(DtoJob d) {
    validate(d);
    var e = adapter.createEntity(d);
    e.setCustomer(ownership.customer(d.getCustomerId()));
    e.setState(
        states
            .findById(d.getStateName() == null ? "TEKLIF_VERILDI" : d.getStateName())
            .orElseThrow(ApiException::invalid));
    return adapter.toDto(jobRepository.save(e));
  }

  public void deleteJob(Long id) {
    var e = ownership.job(id);
    quotes.deleteForJob(id);
    financeEntries.detachFromJob(id);
    jobRepository.delete(e);
  }

  public DtoJob updateJob(Long id, DtoJob d) {
    var e = ownership.job(id);
    adapter.updateEntity(d, e);
    validate(adapter.toDto(e));
    if (d.getCustomerId() != null && !d.getCustomerId().equals(e.getCustomer().getCustomerId()))
      throw ApiException.invalid();
    if (d.getStateName() != null)
      e.setState(states.findById(d.getStateName()).orElseThrow(ApiException::invalid));
    return adapter.toDto(jobRepository.save(e));
  }

  public List<DtoJob> getAllJobs() {
    return jobRepository.findByCustomer_CompanyUser_CompanyUserId(current.id()).stream()
        .map(adapter::toDto)
        .toList();
  }

  public DtoJob getJobById(Long id) {
    return adapter.toDto(ownership.job(id));
  }

  public List<DtoJob> getJobsByJobName(String name) {
    InputChecks.text(name, 200, true);
    return jobRepository
        .findByCustomer_CompanyUser_CompanyUserIdAndJobNameContainingIgnoreCase(current.id(), name)
        .stream()
        .map(adapter::toDto)
        .toList();
  }

  public List<DtoJob> getJobsByCustomerId(Long id) {
    ownership.customer(id);
    return jobRepository
        .findByCustomer_CustomerIdAndCustomer_CompanyUser_CompanyUserId(id, current.id())
        .stream()
        .map(adapter::toDto)
        .toList();
  }

  private void validate(DtoJob d) {
    InputChecks.text(d.getJobName(), 200, true);
    InputChecks.text(d.getJobAddress(), 1000, false);
  }
}
