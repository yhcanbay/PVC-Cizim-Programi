package com.yhcanbay.PvcApp.security;

import com.yhcanbay.PvcApp.entity.*;
import com.yhcanbay.PvcApp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class Ownership {
  private final CurrentUser current;
  private final CustomerRepository customers;
  private final JobRepository jobs;
  private final MeasureRepository measures;

  public Customer customer(Long id) {
    if (id == null) throw ApiException.invalid();
    return customers
        .findByCustomerIdAndCompanyUser_CompanyUserId(id, current.id())
        .orElseThrow(ApiException::missing);
  }

  public Job job(Long id) {
    if (id == null) throw ApiException.invalid();
    return jobs.findByJobIdAndCustomer_CompanyUser_CompanyUserId(id, current.id())
        .orElseThrow(ApiException::missing);
  }

  public Measure measure(Long id) {
    if (id == null) throw ApiException.invalid();
    return measures
        .findByMeasureIdAndJob_Customer_CompanyUser_CompanyUserId(id, current.id())
        .orElseThrow(ApiException::missing);
  }
}
