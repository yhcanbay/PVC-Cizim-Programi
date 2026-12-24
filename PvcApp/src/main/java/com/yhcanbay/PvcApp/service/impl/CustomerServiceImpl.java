package com.yhcanbay.PvcApp.service.impl;

import com.yhcanbay.PvcApp.adapter.CustomerAdapter;
import com.yhcanbay.PvcApp.dto.DtoCustomer;
import com.yhcanbay.PvcApp.repository.*;
import com.yhcanbay.PvcApp.security.*;
import com.yhcanbay.PvcApp.service.ICustomerService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerServiceImpl implements ICustomerService {
  private final CustomerRepository customerRepository;
  private final CurrentUser current;
  private final Ownership ownership;
  private final SavedQuoteServiceImpl quotes;
  private final FinanceEntryRepository financeEntries;
  private final CustomerAdapter adapter = CustomerAdapter.getInstance();

  public DtoCustomer saveCustomer(DtoCustomer dto) {
    validate(dto);
    var e = adapter.createEntity(dto);
    e.setCompanyUser(current.entity());
    return adapter.toDto(customerRepository.save(e));
  }

  public void deleteCustomer(Long id) {
    var c = ownership.customer(id);
    quotes.deleteForCustomer(id);
    financeEntries.detachFromCustomer(id);
    customerRepository.delete(c);
  }

  public DtoCustomer updateCustomer(Long id, DtoCustomer dto) {
    var e = ownership.customer(id);
    adapter.updateEntity(dto, e);
    validate(adapter.toDto(e));
    return adapter.toDto(customerRepository.save(e));
  }

  public List<DtoCustomer> getAllCustomers() {
    return customerRepository.findByCompanyUser_CompanyUserId(current.id()).stream()
        .map(adapter::toDto)
        .toList();
  }

  public DtoCustomer getByCustomerId(Long id) {
    return adapter.toDto(ownership.customer(id));
  }

  public List<DtoCustomer> getCustomersByFirstName(String name) {
    InputChecks.text(name, 100, true);
    return customerRepository
        .findByCompanyUser_CompanyUserIdAndFirstNameContainingIgnoreCase(current.id(), name)
        .stream()
        .map(adapter::toDto)
        .toList();
  }

  private void validate(DtoCustomer d) {
    InputChecks.text(d.getFirstName(), 100, true);
    InputChecks.text(d.getLastName(), 100, true);
    InputChecks.text(d.getPhoneNumber(), 32, false);
  }
}
